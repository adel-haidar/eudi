import { UpperCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { VerificationRequest } from '@models/credential.model';
import { AIAgentService } from '@services/AIAgentService';
import { LissiConnectorService } from '@services/lissi-connector-service';
import { QRCodeComponent } from 'angularx-qrcode';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-dashboard',
  imports: [QRCodeComponent, UpperCasePipe,
    MatButtonModule, MatCardModule, MatChipsModule, MatDividerModule, MatFormFieldModule, MatSelectModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {

  private lissi = inject(LissiConnectorService);
  private agent = inject(AIAgentService);
  readonly result = signal<string | null>(null);
  readonly verificationType = signal<'pid_verification' | 'age_verification' | 'sca'>('pid_verification');
  readonly activateVerification = signal<VerificationRequest | null>(null);
  readonly activeStatus = computed(() =>
    this.activateVerification()
      ? this.lissi.verifications().find(v => v.id === this.activateVerification()!.id)?.status
      : null
  );
  readonly liveVerification = computed(() =>
    this.lissi.verifications().find(v => v.id === this.activateVerification()?.id) ?? null
  );

  readonly statusClass = computed(() => {
    const base = 'px-3 py-1 rounded-full text-xs font-medium';
    const s = this.activeStatus();
    if (s === 'verified') return `${base} bg-green-100 text-green-700`;
    if (s === 'failed') return `${base} bg-red-100 text-red-700`;
    if (s === 'scanned') return `${base} bg-yellow-100 text-yellow-700`;
    return `${base} bg-gray-100 text-gray-600`;
  });

  startIdentityVerification = async () => {
    const attributeMap = {
      pid_verification: ['givenName', 'familyName', 'dateOfBirth', 'nationality', 'issuingCountry'],
      age_verification: ['dateOfBirth', 'ageOver18'],
      sca: ['givenName', 'familyName', 'documentNumber'],
    };
    const verification = await this.lissi.createVerificationRequest(this.verificationType(), attributeMap[this.verificationType()]);
    this.activateVerification.set(verification);
    this.result.set(`Verification Request Created: ${verification.id}`);
  }



}
