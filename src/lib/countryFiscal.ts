import { VERIFACTU_EMITTER_NIF } from './verifactu';

export interface CountryTaxRateOption {
  value: number;
  label: string;
}

export interface CountryGatewayItem {
  name: string;
  detailKey?: string;
  detailFallback: string;
  stateKey: 'settings.general.gwConnected' | 'settings.general.gwAvailable' | 'settings.general.gwEnabled';
}

export interface CountryFiscalProfile {
  country: string;
  countryCode: string;
  isSpain: boolean;
  /** Short tax name shown on invoices/forms (Spain: 'IVA', PT: 'IVA PT', FR: 'TVA', UK: 'VAT', etc.) */
  taxName: string;
  /** Generic tax field label for non-Spain countries in Ajustes */
  taxFieldLabel: string;
  taxFieldLabelForm: string;
  /** Tax ID label for issuer/recipient */
  taxIdLabel: string;
  taxIdShort: string;
  taxIdPlaceholder: string;
  defaultTaxRate: number;
  taxRates: CountryTaxRateOption[];
  gateways: CountryGatewayItem[];
  allowBizum: boolean;
}

export function isSpainCountry(country?: string | null): boolean {
  const raw = (country || '').trim().toLowerCase();
  if (!raw) return true;
  return raw === 'españa' || raw === 'spain' || raw === 'es';
}

const SPAIN_PROFILE: CountryFiscalProfile = {
  country: 'España',
  countryCode: 'ES',
  isSpain: true,
  taxName: 'IVA',
  taxFieldLabel: 'IVA por defecto',
  taxFieldLabelForm: 'IVA por Defecto (%)',
  taxIdLabel: 'NIF / CIF',
  taxIdShort: 'NIF',
  taxIdPlaceholder: VERIFACTU_EMITTER_NIF,
  defaultTaxRate: 21,
  taxRates: [
    { value: 21, label: 'General' },
    { value: 10, label: 'Reducido' },
    { value: 4, label: 'Superreducido' },
    { value: 0, label: 'Exento' },
  ],
  gateways: [
    {
      name: 'Stripe Connect',
      detailKey: 'settings.general.gwStripeDetail',
      detailFallback: 'Visa, Mastercard y Apple Pay',
      stateKey: 'settings.general.gwConnected',
    },
    {
      name: 'Redsys TPV Virtual',
      detailKey: 'settings.general.gwRedsysDetail',
      detailFallback: 'Pasarela bancaria española',
      stateKey: 'settings.general.gwAvailable',
    },
    {
      name: 'Bizum Pay',
      detailKey: 'settings.general.gwBizumDetail',
      detailFallback: 'Cobro instantáneo por móvil',
      stateKey: 'settings.general.gwEnabled',
    },
  ],
  allowBizum: true,
};

const PROFILES_BY_KEY: Record<string, CountryFiscalProfile> = {
  portugal: {
    country: 'Portugal',
    countryCode: 'PT',
    isSpain: false,
    taxName: 'Imposto (PT)',
    taxFieldLabel: 'Impuesto por defecto',
    taxFieldLabelForm: 'Impuesto por Defecto (%)',
    taxIdLabel: 'NIF / NIPC',
    taxIdShort: 'NIPC',
    taxIdPlaceholder: 'PT509123456',
    defaultTaxRate: 23,
    taxRates: [
      { value: 23, label: 'Normal (PT)' },
      { value: 13, label: 'Intermedio (PT)' },
      { value: 6, label: 'Reducido (PT)' },
      { value: 0, label: 'Exento' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'MB WAY',
        detailFallback: 'Pago móvil instantáneo (Portugal)',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'Multibanco',
        detailFallback: 'Referencia bancaria local',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  francia: {
    country: 'Francia',
    countryCode: 'FR',
    isSpain: false,
    taxName: 'TVA',
    taxFieldLabel: 'Impuesto por defecto (TVA)',
    taxFieldLabelForm: 'Impuesto por Defecto (TVA %)',
    taxIdLabel: 'SIRET / TVA',
    taxIdShort: 'TVA',
    taxIdPlaceholder: 'FR12345678901',
    defaultTaxRate: 20,
    taxRates: [
      { value: 20, label: 'General (TVA)' },
      { value: 10, label: 'Intermedio (TVA)' },
      { value: 5.5, label: 'Reducido (TVA)' },
      { value: 0, label: 'Exento' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'Cartes Bancaires (CB)',
        detailFallback: 'Red local de tarjetas',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'SEPA Direct Debit',
        detailFallback: 'Domiciliación bancaria europea',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  italia: {
    country: 'Italia',
    countryCode: 'IT',
    isSpain: false,
    taxName: 'Imposta (IT)',
    taxFieldLabel: 'Impuesto por defecto',
    taxFieldLabelForm: 'Impuesto por Defecto (%)',
    taxIdLabel: 'P.IVA / CF',
    taxIdShort: 'P.IVA',
    taxIdPlaceholder: 'IT12345678901',
    defaultTaxRate: 22,
    taxRates: [
      { value: 22, label: 'Ordinario (IT)' },
      { value: 10, label: 'Reducido (IT)' },
      { value: 4, label: 'Mínimo (IT)' },
      { value: 0, label: 'Exento' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'Satispay',
        detailFallback: 'Pago móvil instantáneo',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'SEPA Direct Debit',
        detailFallback: 'Domiciliación bancaria europea',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  alemania: {
    country: 'Alemania',
    countryCode: 'DE',
    isSpain: false,
    taxName: 'MwSt',
    taxFieldLabel: 'Impuesto por defecto (MwSt)',
    taxFieldLabelForm: 'Impuesto por Defecto (MwSt %)',
    taxIdLabel: 'USt-IdNr.',
    taxIdShort: 'USt-Id',
    taxIdPlaceholder: 'DE123456789',
    defaultTaxRate: 19,
    taxRates: [
      { value: 19, label: 'General (MwSt)' },
      { value: 7, label: 'Reducido (MwSt)' },
      { value: 0, label: 'Exento' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'SEPA Direct Debit',
        detailFallback: 'Domiciliación bancaria europea',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'PayPal',
        detailFallback: 'Cartera digital internacional',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  'reino unido': {
    country: 'Reino Unido',
    countryCode: 'GB',
    isSpain: false,
    taxName: 'VAT',
    taxFieldLabel: 'Impuesto por defecto (VAT)',
    taxFieldLabelForm: 'Impuesto por Defecto (VAT %)',
    taxIdLabel: 'VAT / Company ID',
    taxIdShort: 'VAT ID',
    taxIdPlaceholder: 'GB123456789',
    defaultTaxRate: 20,
    taxRates: [
      { value: 20, label: 'Standard (VAT)' },
      { value: 5, label: 'Reduced (VAT)' },
      { value: 0, label: 'Zero-rated / Exempt' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'Faster Payments',
        detailFallback: 'Transferencia bancaria instantánea',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'PayPal',
        detailFallback: 'Cartera digital internacional',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  andorra: {
    country: 'Andorra',
    countryCode: 'AD',
    isSpain: false,
    taxName: 'IGI',
    taxFieldLabel: 'Impuesto por defecto (IGI)',
    taxFieldLabelForm: 'Impuesto por Defecto (IGI %)',
    taxIdLabel: 'NRT',
    taxIdShort: 'NRT',
    taxIdPlaceholder: 'L-712345-A',
    defaultTaxRate: 4.5,
    taxRates: [
      { value: 4.5, label: 'General (IGI)' },
      { value: 1, label: 'Reducido (IGI)' },
      { value: 0, label: 'Exento' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'Transferencia bancaria',
        detailFallback: 'Cobro por transferencia SEPA',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  méxico: {
    country: 'México',
    countryCode: 'MX',
    isSpain: false,
    taxName: 'Impuesto (MX)',
    taxFieldLabel: 'Impuesto por defecto',
    taxFieldLabelForm: 'Impuesto por Defecto (%)',
    taxIdLabel: 'RFC',
    taxIdShort: 'RFC',
    taxIdPlaceholder: 'ABC123456T1A',
    defaultTaxRate: 16,
    taxRates: [
      { value: 16, label: 'General (MX)' },
      { value: 8, label: 'Frontera (MX)' },
      { value: 0, label: 'Exento' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'SPEI',
        detailFallback: 'Transferencia interbancaria instantánea',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'Mercado Pago',
        detailFallback: 'Cobros digitales y billetera',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  argentina: {
    country: 'Argentina',
    countryCode: 'AR',
    isSpain: false,
    taxName: 'Impuesto (AR)',
    taxFieldLabel: 'Impuesto por defecto',
    taxFieldLabelForm: 'Impuesto por Defecto (%)',
    taxIdLabel: 'CUIT',
    taxIdShort: 'CUIT',
    taxIdPlaceholder: '30-71234567-9',
    defaultTaxRate: 21,
    taxRates: [
      { value: 21, label: 'General (AR)' },
      { value: 10.5, label: 'Reducido (AR)' },
      { value: 0, label: 'Exento' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'Mercado Pago',
        detailFallback: 'Cobro instantáneo, QR y cuotas',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'Transferencia bancaria',
        detailFallback: 'CBU / Alias bancario',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
  'estados unidos': {
    country: 'Estados Unidos',
    countryCode: 'US',
    isSpain: false,
    taxName: 'Sales Tax',
    taxFieldLabel: 'Impuesto por defecto (Sales Tax)',
    taxFieldLabelForm: 'Impuesto por Defecto (Sales Tax %)',
    taxIdLabel: 'EIN / Tax ID',
    taxIdShort: 'EIN',
    taxIdPlaceholder: '12-3456789',
    defaultTaxRate: 8,
    taxRates: [
      { value: 8, label: 'Standard' },
      { value: 5, label: 'Reduced' },
      { value: 0, label: 'Tax-exempt' },
    ],
    gateways: [
      {
        name: 'Stripe Connect',
        detailKey: 'settings.general.gwStripeDetail',
        detailFallback: 'Visa, Mastercard y Apple Pay',
        stateKey: 'settings.general.gwConnected',
      },
      {
        name: 'ACH Direct Debit',
        detailFallback: 'Débito bancario doméstico',
        stateKey: 'settings.general.gwEnabled',
      },
      {
        name: 'PayPal',
        detailFallback: 'Cartera digital internacional',
        stateKey: 'settings.general.gwAvailable',
      },
    ],
    allowBizum: false,
  },
};

const GENERIC_INTL_PROFILE: CountryFiscalProfile = {
  country: 'Otro',
  countryCode: 'INTL',
  isSpain: false,
  taxName: 'Impuesto',
  taxFieldLabel: 'Impuesto por defecto',
  taxFieldLabelForm: 'Impuesto por Defecto (%)',
  taxIdLabel: 'ID fiscal / Tax ID',
  taxIdShort: 'ID fiscal',
  taxIdPlaceholder: 'ID-12345678',
  defaultTaxRate: 20,
  taxRates: [
    { value: 20, label: 'General' },
    { value: 10, label: 'Reducido' },
    { value: 0, label: 'Exento' },
  ],
  gateways: [
    {
      name: 'Stripe Connect',
      detailKey: 'settings.general.gwStripeDetail',
      detailFallback: 'Visa, Mastercard y Apple Pay',
      stateKey: 'settings.general.gwConnected',
    },
    {
      name: 'SEPA / Transferencia',
      detailFallback: 'Transferencia bancaria internacional',
      stateKey: 'settings.general.gwEnabled',
    },
    {
      name: 'PayPal',
      detailFallback: 'Cartera digital internacional',
      stateKey: 'settings.general.gwAvailable',
    },
  ],
  allowBizum: false,
};

export function getCountryFiscalProfile(country?: string | null): CountryFiscalProfile {
  if (isSpainCountry(country)) return SPAIN_PROFILE;
  const key = (country || '').trim().toLowerCase();
  if (PROFILES_BY_KEY[key]) return PROFILES_BY_KEY[key];
  if (key === 'france') return PROFILES_BY_KEY.francia;
  if (key === 'italy') return PROFILES_BY_KEY.italia;
  if (key === 'germany') return PROFILES_BY_KEY.alemania;
  if (key === 'united kingdom' || key === 'uk') return PROFILES_BY_KEY['reino unido'];
  if (key === 'mexico') return PROFILES_BY_KEY.méxico;
  if (key === 'united states' || key === 'usa' || key === 'ee.uu.') return PROFILES_BY_KEY['estados unidos'];
  return { ...GENERIC_INTL_PROFILE, country: country || 'Otro' };
}

/**
 * Returns the effective tax rate for the club: respects a saved custom rate
 * when it belongs to the active country's tax rates, otherwise falls back to
 * the country's standard rate.
 */
export function resolveClubTaxRate(
  country?: string | null,
  savedRate?: number | null
): number {
  const profile = getCountryFiscalProfile(country);
  if (
    typeof savedRate === 'number' &&
    Number.isFinite(savedRate) &&
    profile.taxRates.some((r) => r.value === savedRate)
  ) {
    return savedRate;
  }
  return profile.defaultTaxRate;
}
