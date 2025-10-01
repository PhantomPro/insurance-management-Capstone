import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private base = '/api/v1/payments'
  constructor(private http: HttpClient) {}

  makePayment(body: { userPolicyId: string; amount: number; method: string }) {
    return this.http.post(this.base, body)
  }
  myPayments() { return this.http.get(`${this.base}/my`) }
  allPayments() { return this.http.get(this.base) }
}








