import asyncio
import os
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .database import get_db
from .models import Item, Kategori

load_dotenv()
LLM_MODE = os.environ.get("LLM_MODE", "tiruan")

app = FastAPI(title="API Inventaris Laboratorium dengan PostgreSQL")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


class KategoriOut(BaseModel):
    id: int
    nama: str


class ItemIn(BaseModel):
    judul: str = Field(min_length=3)
    kategori: str = Field(min_length=1)
    kodeAlat: str = Field(min_length=1, max_length=12)
    jumlah: int = Field(ge=0)
    kondisi: Literal["Baik", "Rusak Ringan", "Rusak Berat"]


class ItemOut(BaseModel):
    id: int
    judul: str
    kategori: str
    kodeAlat: str
    jumlah: int
    kondisi: str


def _to_item_out(item: Item) -> ItemOut:
    return ItemOut(
        id=item.id,
        judul=item.judul,
        kategori=item.kategori.nama,
        kodeAlat=item.kode_alat,
        jumlah=item.jumlah,
        kondisi=item.kondisi,
    )


def _get_kategori_or_404(db: Session, nama: str) -> Kategori:
    kat = db.scalar(select(Kategori).where(Kategori.nama == nama))
    if not kat:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")
    return kat


@app.get("/")
def beranda():
    return {"pesan": "API Inventaris Laboratorium berjalan"}


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    rows = db.scalars(select(Kategori).order_by(Kategori.id)).all()
    return [KategoriOut(id=k.id, nama=k.nama) for k in rows]


@app.get("/item", response_model=list[ItemOut])
def daftar_item(
    kategori: str | None = None,
    cari: str | None = None,
    db: Session = Depends(get_db),
):
    q = select(Item).options(selectinload(Item.kategori)).order_by(Item.id)
    if kategori and kategori != "Semua":
        q = q.join(Item.kategori).where(Kategori.nama == kategori)
    if cari:
        q = q.where(Item.judul.ilike(f"%{cari}%"))
    rows = db.scalars(q).all()
    return [_to_item_out(item) for item in rows]


@app.get("/item/{item_id}", response_model=ItemOut)
def detail_item(item_id: int, db: Session = Depends(get_db)):
    item = db.scalar(
        select(Item).options(selectinload(Item.kategori)).where(Item.id == item_id)
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    return _to_item_out(item)


@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(payload: ItemIn, db: Session = Depends(get_db)):
    judul = payload.judul.strip()
    if len(judul) < 3:
        raise HTTPException(status_code=422, detail="Judul minimal 3 karakter")

    if db.scalar(select(Item).where(Item.kode_alat == payload.kodeAlat)):
        raise HTTPException(status_code=409, detail="Kode alat sudah ada")

    kat = _get_kategori_or_404(db, payload.kategori)
    baru = Item(
        kode_alat=payload.kodeAlat,
        judul=judul,
        kategori_id=kat.id,
        jumlah=payload.jumlah,
        kondisi=payload.kondisi,
    )
    db.add(baru)
    db.commit()
    db.refresh(baru)
    baru.kategori = kat
    return _to_item_out(baru)


@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, payload: ItemIn, db: Session = Depends(get_db)):
    item = db.scalar(
        select(Item).options(selectinload(Item.kategori)).where(Item.id == item_id)
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")

    judul = payload.judul.strip()
    if len(judul) < 3:
        raise HTTPException(status_code=422, detail="Judul minimal 3 karakter")

    if payload.kodeAlat != item.kode_alat and db.scalar(
        select(Item).where(Item.kode_alat == payload.kodeAlat)
    ):
        raise HTTPException(status_code=409, detail="Kode alat sudah ada")

    kat = _get_kategori_or_404(db, payload.kategori)
    item.kode_alat = payload.kodeAlat
    item.judul = judul
    item.kategori_id = kat.id
    item.jumlah = payload.jumlah
    item.kondisi = payload.kondisi
    db.commit()
    db.refresh(item)
    item.kategori = kat
    return _to_item_out(item)


KategoriLiteral = Literal[
    "Komputer", "Jaringan", "Multimedia", "Elektronika", "Alat Ukur"
]

SISTEM_SARAN_KATEGORI = (
    "Kamu asisten klasifikasi inventaris laboratorium kampus. "
    "Balas HANYA dengan objek JSON valid tanpa teks tambahan atau markdown code block, "
    'berformat: {"kategori": "...", "alasan": "..."}. '
    "Field 'kategori' HARUS persis salah satu dari: "
    "Komputer, Jaringan, Multimedia, Elektronika, Alat Ukur. "
    "Field 'alasan' berisi 1 kalimat singkat."
)


class SaranKategoriIn(BaseModel):
    judul: str = Field(min_length=3, max_length=200)


class SaranKategoriOut(BaseModel):
    kategori: KategoriLiteral
    alasan: str = Field(min_length=3, max_length=300)


def _saran_tiruan(judul: str) -> SaranKategoriOut:
    teks = judul.lower()
    aturan = [
        (("router", "switch", "lan", "wifi", "access point", "mikrotik"), "Jaringan"),
        (("arduino", "raspberry", "esp", "sensor", "resistor", "mikrokontroler"), "Elektronika"),
        (("printer", "speaker", "proyektor", "kamera", "mikrofon"), "Multimedia"),
        (("meter", "tester", "oscilloscope", "osiloskop", "multimeter", "ukur"), "Alat Ukur"),
    ]
    for kata_kunci, kat in aturan:
        if any(k in teks for k in kata_kunci):
            return SaranKategoriOut(
                kategori=kat,
                alasan=f"'{judul}' cocok masuk kategori {kat} (mode tiruan).",
            )
    return SaranKategoriOut(
        kategori="Komputer",
        alasan=f"'{judul}' disarankan ke kategori Komputer (mode tiruan).",
    )


async def _tanya_llm(sistem: str, isi: str) -> str:
    base_url = os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1").rstrip("/")
    model = os.environ.get("LLM_MODEL", "llama3.2")
    api_key = os.environ.get("LLM_API_KEY", "").strip()

    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": sistem},
            {"role": "user", "content": isi},
        ],
        "temperature": 0.2,
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            res = await client.post(
                f"{base_url}/chat/completions",
                headers=headers,
                json=payload,
            )
            res.raise_for_status()
            data = res.json()
            return data["choices"][0]["message"]["content"].strip()
    except (httpx.HTTPError, KeyError, IndexError, TypeError) as exc:
        raise HTTPException(status_code=502, detail="Gagal menghubungi layanan LLM") from exc


@app.post("/saran-kategori", response_model=SaranKategoriOut)
async def saran_kategori(payload: SaranKategoriIn):
    judul = payload.judul.strip()
    if len(judul) < 3:
        raise HTTPException(status_code=422, detail="Judul minimal 3 karakter")

    if LLM_MODE == "tiruan":
        await asyncio.sleep(2)
        return _saran_tiruan(judul)

    keluaran = await _tanya_llm(SISTEM_SARAN_KATEGORI, f"Nama alat laboratorium: {judul}")
    try:
        return SaranKategoriOut.model_validate_json(keluaran)
    except ValidationError as exc:
        raise HTTPException(
            status_code=502,
            detail="Keluaran AI tidak sesuai format kategori yang valid",
        ) from exc


@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    item = db.scalar(select(Item).where(Item.id == item_id))
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")

    db.delete(item)
    db.commit()
