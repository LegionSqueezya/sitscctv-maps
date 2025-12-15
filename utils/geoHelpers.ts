export const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const extractKecamatan = (lokasiString: string) => {
  if (!lokasiString) return "Lainnya";
  const lowerCaseLokasi = lokasiString.toLowerCase();
  
  const surabayaKecamatan = [
    "genteng", "wonokromo", "rungkut", "sukolilo", "gubeng", "kenjeran",
    "tambaksari", "semampir", "asemrowo", "benowo", "pakal", "dukuh pakis",
    "karang pilang", "wiyung", "gunung anyar", "pabean cantikan",
    "simokerto", "tegalsari", "banyuurip", "sambikerep", "mulyorejo",
    "tandes", "bulak", "wonocolo", "gayungan", "jambangan", "ketintang",
    "ngagel", "keputih", "lakarsantri", "tenggilis mejoyo", "krembangan", "bubutan", "sawahan"
  ];

  for (const kec of surabayaKecamatan) {
    if (lowerCaseLokasi.includes(kec)) {
      return kec.charAt(0).toUpperCase() + kec.slice(1); // Capitalize first letter
    }
  }

  return "Lainnya";
};