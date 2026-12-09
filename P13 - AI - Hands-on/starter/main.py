import asyncio
import os
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ValidationError

load_dotenv()
MODE = os.environ.get("LLM_MODE", "tiruan")

app = FastAPI(title="API Ringkas")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SISTEM_PROMPT = (
    "Kamu adalah asisten peringkas pengumuman kampus. "
    "Balas HANYA dengan objek JSON valid tanpa teks lain atau markdown code block. "
    'Format JSON wajib: {"poin": ["kalimat 1", "kalimat 2"], "kategori": "..."}. '
    "Field 'poin' berisi 1 sampai 3 poin ringkas. "
    "Field 'kategori' HARUS salah satu dari: akademik, jadwal, kegiatan, lainnya."
)


class TeksIn(BaseModel):
    teks: str = Field(min_length=50, max_length=4300)


class Ringkasan(BaseModel):
    poin: list[str] = Field(min_length=1, max_length=3)
    kategori: Literal["akademik", "jadwal", "kegiatan", "lainnya"]


async def tanya_llm(sistem: str, isi: str) -> str:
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
        raise HTTPException(
            status_code=502,
            detail="Gagal menghubungi layanan LLM",
        ) from exc


@app.post("/ringkas", response_model=Ringkasan)
async def ringkas(data: TeksIn):
    if MODE == "tiruan":
        await asyncio.sleep(3)
        return Ringkasan(
            poin=[
                "Pengumuman diringkas dalam mode tiruan.",
                "Ubah LLM_MODE=sungguhan di berkas .env untuk memakai LLM.",
            ],
            kategori="akademik",
        )

    keluaran = await tanya_llm(SISTEM_PROMPT, data.teks)
    try:
        return Ringkasan.model_validate_json(keluaran)
    except ValidationError as exc:
        raise HTTPException(
            status_code=502,
            detail="Keluaran LLM tidak sesuai format JSON Ringkasan",
        ) from exc