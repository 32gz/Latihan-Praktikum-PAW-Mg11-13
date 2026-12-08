from sqlalchemy import CheckConstraint, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)

    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("char_length(trim(judul)) >= 3", name="item_judul_check"),
        CheckConstraint("jumlah >= 0", name="item_jumlah_check"),
        CheckConstraint(
            "kondisi IN ('Baik', 'Rusak Ringan', 'Rusak Berat')",
            name="item_kondisi_check",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    kode_alat: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    judul: Mapped[str] = mapped_column(Text, nullable=False)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )
    jumlah: Mapped[int] = mapped_column(nullable=False)
    kondisi: Mapped[str] = mapped_column(String(20), nullable=False)

    kategori: Mapped["Kategori"] = relationship(back_populates="items")
