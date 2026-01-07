export interface FormValues {
  avatarUrl: string;
  username: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  district: string;
  province: string;
  country: string;
  postalCode: string;
  headline: string;
  biography: string;
  websiteUrl: string;
  instagram: string;
  twitter: string;
  profileCategories: string[];
  roles: string[];
  artisticVibes: string[];
  artisticValues: string[];
  artisticMediums: string[];
  connectionAffiliations: string;
  connectionSeenAt: string;
  connectionCurrently: string;
}

export type FormErrors = Partial<Record<keyof FormValues, string>>;
