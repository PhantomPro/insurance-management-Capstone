import { Component, EventEmitter, Input, Output } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-policy-card',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="flex flex-col rounded-lg border bg-white p-4 shadow-sm">
    <div class="flex items-start justify-between gap-2">
      <h3 class="text-lg font-semibold text-gray-900">{{ policy?.name || policy?.title || 'Policy' }}</h3>
      <span class="text-xs text-gray-500">{{ policy?._id }}</span>
    </div>
    <p class="mt-1 text-sm text-gray-600 line-clamp-3">{{ policy?.description || '—' }}</p>
    <div class="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-700">
      <span *ngIf="policy?.premium">Premium: <b class="text-gray-900">{{ policy.premium | currency:'USD':'symbol':'1.0-0' }}</b></span>
      <span *ngIf="policy?.termMonths">Term: <b class="text-gray-900">{{ policy.termMonths }} mo</b></span>
    </div>
    <div class="mt-4 flex items-center gap-2">
      <button (click)="purchase.emit(policy)" class="inline-flex items-center justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500">Purchase</button>
      <ng-content />
    </div>
  </div>
  `
})
export class PolicyCardComponent {
  @Input() policy: any
  @Output() purchase = new EventEmitter<any>()
}








