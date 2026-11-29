export interface NigerianStateSeed {
  code: string;
  name: string;
  geoZone: string;
}

export interface NigerianLgaSeed {
  stateCode: string;
  stateName: string;
  lgaName: string;
}

export interface ListingCategorySeed {
  name: string;
  slug: string;
  sortOrder: number;
  description?: string | null;
  isActive?: boolean;
}

export const NIGERIAN_STATES_SEED: NigerianStateSeed[] = [
  { code: 'AB', name: 'Abia', geoZone: 'South East' },
  { code: 'AD', name: 'Adamawa', geoZone: 'North East' },
  { code: 'AK', name: 'Akwa Ibom', geoZone: 'South South' },
  { code: 'AN', name: 'Anambra', geoZone: 'South East' },
  { code: 'BA', name: 'Bauchi', geoZone: 'North East' },
  { code: 'BY', name: 'Bayelsa', geoZone: 'South South' },
  { code: 'BE', name: 'Benue', geoZone: 'North Central' },
  { code: 'BO', name: 'Borno', geoZone: 'North East' },
  { code: 'CR', name: 'Cross River', geoZone: 'South South' },
  { code: 'DE', name: 'Delta', geoZone: 'South South' },
  { code: 'EB', name: 'Ebonyi', geoZone: 'South East' },
  { code: 'ED', name: 'Edo', geoZone: 'South South' },
  { code: 'EK', name: 'Ekiti', geoZone: 'South West' },
  { code: 'EN', name: 'Enugu', geoZone: 'South East' },
  { code: 'FC', name: 'FCT - Abuja', geoZone: 'North Central' },
  { code: 'GO', name: 'Gombe', geoZone: 'North East' },
  { code: 'IM', name: 'Imo', geoZone: 'South East' },
  { code: 'JI', name: 'Jigawa', geoZone: 'North West' },
  { code: 'KD', name: 'Kaduna', geoZone: 'North West' },
  { code: 'KN', name: 'Kano', geoZone: 'North West' },
  { code: 'KT', name: 'Katsina', geoZone: 'North West' },
  { code: 'KE', name: 'Kebbi', geoZone: 'North West' },
  { code: 'KO', name: 'Kogi', geoZone: 'North Central' },
  { code: 'KW', name: 'Kwara', geoZone: 'North Central' },
  { code: 'LA', name: 'Lagos', geoZone: 'South West' },
  { code: 'NA', name: 'Nasarawa', geoZone: 'North Central' },
  { code: 'NI', name: 'Niger', geoZone: 'North Central' },
  { code: 'OG', name: 'Ogun', geoZone: 'South West' },
  { code: 'ON', name: 'Ondo', geoZone: 'South West' },
  { code: 'OS', name: 'Osun', geoZone: 'South West' },
  { code: 'OY', name: 'Oyo', geoZone: 'South West' },
  { code: 'PL', name: 'Plateau', geoZone: 'North Central' },
  { code: 'RI', name: 'Rivers', geoZone: 'South South' },
  { code: 'SO', name: 'Sokoto', geoZone: 'North West' },
  { code: 'TA', name: 'Taraba', geoZone: 'North East' },
  { code: 'YO', name: 'Yobe', geoZone: 'North East' },
  { code: 'ZA', name: 'Zamfara', geoZone: 'North West' },
];

export const NIGERIAN_LGAS_SEED: NigerianLgaSeed[] = [
  { stateCode: 'RI', stateName: 'Rivers', lgaName: 'Port Harcourt' },
  { stateCode: 'RI', stateName: 'Rivers', lgaName: 'Obio/Akpor' },
  { stateCode: 'RI', stateName: 'Rivers', lgaName: 'Eleme' },
  { stateCode: 'RI', stateName: 'Rivers', lgaName: 'Ikwerre' },
  { stateCode: 'RI', stateName: 'Rivers', lgaName: 'Oyigbo' },
  { stateCode: 'RI', stateName: 'Rivers', lgaName: 'Bonny' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Ikeja' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Eti-Osa' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Lagos Island' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Lagos Mainland' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Surulere' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Alimosho' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Kosofe' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Ikorodu' },
  { stateCode: 'LA', stateName: 'Lagos', lgaName: 'Lekki / Ibeju-Lekki' },
  { stateCode: 'FC', stateName: 'FCT - Abuja', lgaName: 'Abuja Municipal (AMAC)' },
  { stateCode: 'FC', stateName: 'FCT - Abuja', lgaName: 'Bwari' },
  { stateCode: 'FC', stateName: 'FCT - Abuja', lgaName: 'Gwagwalada' },
  { stateCode: 'FC', stateName: 'FCT - Abuja', lgaName: 'Kuje' },
  { stateCode: 'KN', stateName: 'Kano', lgaName: 'Kano Municipal' },
  { stateCode: 'KN', stateName: 'Kano', lgaName: 'Nassarawa' },
  { stateCode: 'KN', stateName: 'Kano', lgaName: 'Fagge' },
  { stateCode: 'KN', stateName: 'Kano', lgaName: 'Tarauni' },
  { stateCode: 'OY', stateName: 'Oyo', lgaName: 'Ibadan North' },
  { stateCode: 'OY', stateName: 'Oyo', lgaName: 'Ibadan South-West' },
  { stateCode: 'OY', stateName: 'Oyo', lgaName: 'Egbeda' },
  { stateCode: 'OY', stateName: 'Oyo', lgaName: 'Ogbomosho North' },
  { stateCode: 'EN', stateName: 'Enugu', lgaName: 'Enugu North' },
  { stateCode: 'EN', stateName: 'Enugu', lgaName: 'Enugu South' },
  { stateCode: 'EN', stateName: 'Enugu', lgaName: 'Enugu East' },
  { stateCode: 'EN', stateName: 'Enugu', lgaName: 'Nsukka' },
  { stateCode: 'IM', stateName: 'Imo', lgaName: 'Owerri Municipal' },
  { stateCode: 'IM', stateName: 'Imo', lgaName: 'Owerri North' },
  { stateCode: 'IM', stateName: 'Imo', lgaName: 'Owerri West' },
  { stateCode: 'IM', stateName: 'Imo', lgaName: 'Orlu' },
  { stateCode: 'OG', stateName: 'Ogun', lgaName: 'Abeokuta South' },
  { stateCode: 'OG', stateName: 'Ogun', lgaName: 'Abeokuta North' },
  { stateCode: 'OG', stateName: 'Ogun', lgaName: 'Ado-Odo/Ota' },
  { stateCode: 'OG', stateName: 'Ogun', lgaName: 'Sagamu' },
  { stateCode: 'AN', stateName: 'Anambra', lgaName: 'Awka South' },
  { stateCode: 'AN', stateName: 'Anambra', lgaName: 'Onitsha North' },
  { stateCode: 'AN', stateName: 'Anambra', lgaName: 'Nnewi North' },
  { stateCode: 'DE', stateName: 'Delta', lgaName: 'Oshimili South (Asaba)' },
  { stateCode: 'DE', stateName: 'Delta', lgaName: 'Warri South' },
  { stateCode: 'DE', stateName: 'Delta', lgaName: 'Uvwie' },
  { stateCode: 'ED', stateName: 'Edo', lgaName: 'Oredo (Benin City)' },
  { stateCode: 'ED', stateName: 'Edo', lgaName: 'Egor' },
  { stateCode: 'ED', stateName: 'Edo', lgaName: 'Ikpoba-Okha' },
  { stateCode: 'KD', stateName: 'Kaduna', lgaName: 'Kaduna North' },
  { stateCode: 'KD', stateName: 'Kaduna', lgaName: 'Kaduna South' },
  { stateCode: 'KD', stateName: 'Kaduna', lgaName: 'Zaria' },
  { stateCode: 'AB', stateName: 'Abia', lgaName: 'Aba North' },
  { stateCode: 'AB', stateName: 'Abia', lgaName: 'Aba South' },
  { stateCode: 'AB', stateName: 'Abia', lgaName: 'Umuahia North' },
];

export const DEFAULT_LISTING_CATEGORIES_SEED: ListingCategorySeed[] = [
  { name: 'Fashion & Apparel', slug: 'fashion-apparel', sortOrder: 1 },
  { name: 'Electronics & Gadgets', slug: 'electronics-gadgets', sortOrder: 2 },
  { name: 'Phones & Accessories', slug: 'phones-accessories', sortOrder: 3 },
  { name: 'Beauty & Personal Care', slug: 'beauty-personal-care', sortOrder: 4 },
  { name: 'Home & Living', slug: 'home-living', sortOrder: 5 },
  { name: 'Health & Wellness', slug: 'health-wellness', sortOrder: 6 },
  { name: 'Groceries & Provisions', slug: 'groceries-provisions', sortOrder: 7 },
  { name: 'Books & Education', slug: 'books-education', sortOrder: 8 },
];

export function slugifyCategoryName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
