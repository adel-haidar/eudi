import { Injectable, signal, computed } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { CredentialOffer, VerificationRequest } from '../core/models/credential.model';

@Injectable({ providedIn: 'root' })
export class LissiConnectorService {

  private _verifications = signal<VerificationRequest[]>([]);
  private _credentials = signal<CredentialOffer[]>([]);

  verifications = this._verifications.asReadonly();
  credentials = this._credentials.asReadonly();

  stats = computed(() => ({
    totalVerifications: this._verifications().length,
    successRate: this.calcSuccessRate(),
    pendingRequests: this._verifications().filter(
      v => v.status === 'created' || v.status === 'qr_generated'
    ).length,
    issuedCredentials: this._credentials().filter(c => c.status === 'accepted').length,
  }));

  async createVerificationRequest(
    type: VerificationRequest['type'],
    requestedAttributes: string[]
  ): Promise<VerificationRequest> {
    await this.simulateLatency();

    const request: VerificationRequest = {
      id: uuidv4(),
      type,
      status: 'qr_generated',
      requestedAttributes,
      qrCodeUrl: `https://lissi.mock/verify/${uuidv4()}`,
      createdAt: new Date().toISOString(),
    };

    this._verifications.update(v => [request, ...v]);

    // Simulate wallet scan after 3-8 seconds
    this.simulateWalletInteraction(request.id);

    return request;
  }
  async issueCredential(
    type: CredentialOffer['type'],
    subject: Record<string, unknown>
  ): Promise<CredentialOffer> {
    await this.simulateLatency();

    const offer: CredentialOffer = {
      id: uuidv4(),
      type,
      status: 'offered',
      credentialSubject: subject,
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    }

    this._credentials.update(c => [offer, ...c]);

    setTimeout(() => {
      this._credentials.update(cred =>
        cred.map(c =>
          c.id === offer.id
            ? { ...c, status: 'accepted' as const, walletDID: `did:key:z${uuidv4().slice(0, 32)}` }
            : c
        )
      );
    }, 4000);

    return offer;
  }

  /**
  * GET /api/v1/verification-requests/:id
  */
  getVerification(id: string): VerificationRequest | undefined {
    return this._verifications().find(v => v.id === id);
  }


  simulateLatency() {
    return new Promise(r => setTimeout(r, 300 + Math.random() * 700));
  }

  simulateWalletInteraction(requestId: string): void {
    const scanDelay = 3000 + Math.random() * 5000;

    setTimeout(() => {
      this._verifications.update(verificationsList =>
        verificationsList.map(v => v.id === requestId ? { ...v, status: 'scanned' as const } : v
        )
      );

      setTimeout(() => {
        const success = Math.random() > 0.15; // 85% success rate
        this._verifications.update(vList =>
          vList.map(v =>
            v.id === requestId
              ? {
                ...v,
                status: success ? 'verified' as const : 'failed' as const,
                completedAt: new Date().toISOString(),
                presentedData: success
                  ? {
                    givenName: 'Max',
                    familyName: 'Mustermann',
                    dateOfBirth: '1990-01-01',
                    nationality: 'DE',
                    issuingCountry: 'DE',
                  }
                  : undefined,
              }
              : v
          )
        );
      }, 1500);
    }, scanDelay);
  }

  calcSuccessRate(): any {
    const completed = this._verifications().filter(
      v => v.status === 'verified' || v.status === 'failed'
    );
    if (completed.length === 0) return 0;
    return Math.round(
      (completed.filter(v => v.status === 'verified').length / completed.length) * 100
    );
  }
}
