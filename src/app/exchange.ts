
export interface SupportCodeResponse {
  supported_codes: SupportCodes[];
}

export interface Response {
  base_code: string;
  conversion_rates: ConversionRates[];
}

export interface ConversionRates{
  currency: string;
  value: number;
}

export interface SupportCodes{
  code: string;
  fullName: string;
}
