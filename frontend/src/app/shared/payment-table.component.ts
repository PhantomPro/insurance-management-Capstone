import { Component, Input } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-payment-table',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="overflow-x-auto rounded-lg border bg-white">
    <table class="min-w-full text-sm">
      <thead class="bg-gray-50 text-gray-700">
        <tr>
          <th class="px-4 py-2 text-left">Date</th>
          <th class="px-4 py-2 text-left">Policy</th>
          <th class="px-4 py-2 text-left">Method</th>
          <th class="px-4 py-2 text-left">Amount</th>
          <th class="px-4 py-2 text-left">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let p of payments" class="border-t">
          <td class="px-4 py-2">{{ p.createdAt | date:'medium' }}</td>
          <td class="px-4 py-2">{{ p.userPolicyId?.policyProductId?.name || p.policyId || p.userPolicyId }}</td>
          <td class="px-4 py-2">{{ p.method }}</td>
          <td class="px-4 py-2">{{ p.amount | currency }}</td>
          <td class="px-4 py-2">{{ p.status || 'SUCCESS' }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  `
})
export class PaymentTableComponent { @Input() payments: any[] = [] }








