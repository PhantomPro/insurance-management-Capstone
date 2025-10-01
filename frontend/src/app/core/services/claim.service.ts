import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'

@Injectable({ providedIn: 'root' })
export class ClaimService {
  private base = '/api/v1/claims'
  constructor(private http: HttpClient) {}

  submitClaim(body: { userPolicyId: string; description: string }) { return this.http.post(this.base, body) }
  myClaims() { return this.http.get(`${this.base}/my`) }
  allClaims() { return this.http.get(this.base) }
  updateStatus(id: string, status: 'APPROVED'|'REJECTED') { return this.http.put(`${this.base}/${id}/status`, { status }) }
}



