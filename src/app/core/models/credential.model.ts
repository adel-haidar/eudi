export interface PIDData {
  familyName: string;
  givenName: string;
  dateOfBirth: string;
  nationality: string;
  documentNumber: string;
  issuingCountry: string;
  issuanceDate: string;
  expiryDate: string;
}

export interface CredentialOffer {
  id: string;
  type: 'PID' | 'EAA' | 'QEAA';
  status: 'pending' | 'offered' | 'accepted' | 'rejected' | 'expired';
  credentialSubject: Record<string, unknown>;
  issuedAt?: string;
  expiresAt?: string;
  walletDID?: string;
}

export interface VerificationRequest {
  id: string;
  type: 'pid_verification' | 'age_verification' | 'sca';
  status: 'created' | 'qr_generated' | 'scanned' | 'verified' | 'failed';
  requestedAttributes: string[];
  presentedData?: Partial<PIDData>;
  qrCodeUrl?: string;
  createdAt: string;
  completedAt?: string;
}

export type WalletProtocol = 'OID4VP' | 'OID4VCI' | 'SIOPv2';
