export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article>
      <h2>{nama}</h2>
      <p>Kode: {kode}</p>
      <p>SKS: {sks}</p>
    </article>
  );
}