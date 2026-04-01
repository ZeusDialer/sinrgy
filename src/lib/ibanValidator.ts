// utils/ibanValidator.ts
export function validateIBAN(iban: string): boolean {
  if (!iban) return false;

  // Eliminar espacios y pasar a mayúsculas
  const ibanClean = iban.replace(/\s+/g, '').toUpperCase();

  // Longitud estándar IBAN (15 a 34 caracteres)
  if (ibanClean.length < 15 || ibanClean.length > 34) {
    return false;
  }

  // Mover los 4 primeros caracteres al final
  const rearranged = ibanClean.slice(4) + ibanClean.slice(0, 4);

  // Reemplazar letras por números (A=10, ..., Z=35)
  const numericIban = rearranged.replace(/[A-Z]/g, (char) =>
    (char.charCodeAt(0) - 55).toString()
  );

  // Calcular mod 97 en partes
  let remainder = '';
  for (let i = 0; i < numericIban.length; i += 7) {
    const part = remainder + numericIban.substring(i, i + 7);
    remainder = (parseInt(part, 10) % 97).toString();
  }

  return parseInt(remainder, 10) === 1;
}
