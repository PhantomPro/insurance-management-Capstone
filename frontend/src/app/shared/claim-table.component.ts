import { Component, EventEmitter, Input, Output } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-claim-table',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="overflow-x-auto rounded-lg border bg-white">
    <table class="min-w-full text-sm">
      <thead class="bg-gray-50 text-gray-700">
        <tr>
          <th class="px-4 py-2 text-left">Date</th>
          <th class="px-4 py-2 text-left">Policy</th>
          <th class="px-4 py-2 text-left">Description</th>
          <th class="px-4 py-2 text-left">Status</th>
          <th class="px-4 py-2"></th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let c of claims" class="border-t">
          <td class="px-4 py-2">{{ c.createdAt | date:'medium' }}</td>
          <td class="px-4 py-2">{{ c.policyId?.policyProductId?.name || c.policyId }}</td>
          <td class="px-4 py-2">{{ c.description }}</td>
          <td class="px-4 py-2">{{ c.status }}</td>
          <td class="px-4 py-2 text-right">
            <ng-content />
            <button *ngIf="showActions" (click)="approve.emit(c)" class="text-emerald-600 mr-2">Approve</button>
            <button *ngIf="showActions" (click)="reject.emit(c)" class="text-rose-600">Reject</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  `
})
export class ClaimTableComponent {
  @Input() claims: any[] = []
  @Input() showActions = false
  @Output() approve = new EventEmitter<any>()
  @Output() reject = new EventEmitter<any>()
}








