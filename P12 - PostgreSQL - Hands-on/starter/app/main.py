from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar(sks: int | None = None, batas: int = 8, db: Session = Depends(get_db)):
    q = select(Matkul)
    if sks is not None:
        q = q.where(Matkul.sks == sks)
    q = q.order_by(Matkul.id).limit(batas)
    return db.scalars(q).all()


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail(kode: str, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(
            status_code=404,
            detail="Mata kuliah tidak ditemukan",
        )
    return matkul


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo {nama}"}


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(m: MatkulIn, db: Session = Depends(get_db)):
    if db.scalar(select(Matkul).where(Matkul.kode == m.kode)):
        raise HTTPException(
            status_code=409,
            detail="Kode mata kuliah sudah ada",
        )

    baru = Matkul(**m.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah(kode: str, m: MatkulIn, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(
            status_code=404,
            detail="Mata kuliah tidak ditemukan",
        )

    if m.kode != kode and db.scalar(select(Matkul).where(Matkul.kode == m.kode)):
        raise HTTPException(
            status_code=409,
            detail="Kode mata kuliah sudah ada",
        )

    matkul.kode = m.kode
    matkul.nama = m.nama
    matkul.sks = m.sks
    matkul.deskripsi = m.deskripsi
    db.commit()
    db.refresh(matkul)
    return matkul


@app.delete("/matkul/{kode}", status_code=204)
def hapus(kode: str, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(
            status_code=404,
            detail="Mata kuliah tidak ditemukan",
        )

    try:
        db.delete(matkul)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Mata kuliah masih dipakai di tabel krs",
        )