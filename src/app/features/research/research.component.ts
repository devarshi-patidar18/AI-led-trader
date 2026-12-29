import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TradeDeskDataService } from '../../services/trade-desk-data.service';

interface ResearchBrief {
  name: string;
  outlook: string;
  confidence: string;
  updated: string;
  summary: string;
  strengths: string[];
  risks: string[];
  approach: string;
}

const briefs: Record<string, ResearchBrief> = {
  WIPRO: {
    name: 'WIPRO LTD', outlook: 'CAUTIOUSLY POSITIVE', confidence: '74%', updated: 'Today, 08:45 AM',
    summary: 'Company profit margins improved slightly this quarter with a steady flow of new deals. However, spending from some overseas banking clients remains slow.',
    strengths: ['Improving operating profit margins', 'Healthy large-deal pipeline for upcoming quarters', 'Strong cash reserves on balance sheet'],
    risks: ['Slower growth in European banking clients', 'Currency fluctuations may weigh on near-term profit'],
    approach: 'Consider gradual buying near lower support prices instead of chasing a sharp jump. Wait for steady buying interest before increasing size.'
  },
  INFY: {
    name: 'INFOSYS LTD', outlook: 'POSITIVE', confidence: '81%', updated: 'Today, 08:30 AM',
    summary: 'Infosys raised its annual revenue guidance following strong large-deal wins in North America and steady demand for automation projects.',
    strengths: ['Consistent shareholder dividend track record', 'Upward revision in annual outlook', 'Broad client base across industries'],
    risks: ['Higher employee retention costs', 'Sensitivity to global interest rate changes'],
    approach: 'Staggered entries on mild dips remain sensible. Avoid rushing in immediately after sharp morning gap-ups.'
  },
  TCS: {
    name: 'TATA CONSULTANCY SERVICES', outlook: 'NEUTRAL', confidence: '68%', updated: 'Today, 08:15 AM',
    summary: 'Results were in line with market expectations. The order book remains healthy, though near-term revenue growth looks range-bound.',
    strengths: ['Strong and diversified order book', 'Consistent cash generation', 'Stable client relationships'],
    risks: ['Muted near-term revenue growth', 'Higher costs could pressure margins'],
    approach: 'Wait for a clear break from the current range and confirm with trading volumes before considering a position.'
  },
  HDFCBANK: {
    name: 'HDFC BANK LTD', outlook: 'CAUTIOUSLY POSITIVE', confidence: '72%', updated: 'Today, 08:00 AM',
    summary: 'Deposit growth is improving and asset quality remains stable. Integration benefits are progressing, though margin recovery may take time.',
    strengths: ['Stable asset quality', 'Improving deposit momentum', 'Well-capitalized balance sheet'],
    risks: ['Margin recovery remains gradual', 'Deposit competition may increase funding costs'],
    approach: 'Prefer measured entries and monitor deposit growth and margins in upcoming quarterly updates.'
  }
};

@Component({
  selector: 'app-research',
  imports: [FormsModule],
  templateUrl: './research.component.html'
})
export class ResearchComponent {
  readonly symbols = Object.keys(briefs);
  readonly selectedSymbol = signal('WIPRO');
  readonly brief = signal(briefs['WIPRO']);
  query = 'WIPRO';

  constructor(private readonly desk: TradeDeskDataService) {}

  selectStock(symbol: string): void {
    this.query = symbol;
    this.selectedSymbol.set(symbol);
    this.brief.set(briefs[symbol]);
  }

  analyze(): void {
    const symbol = this.query.trim().toUpperCase();
    if (!briefs[symbol]) {
      this.desk.notify(`No sample briefing for ${symbol || 'that symbol'}. Try WIPRO, INFY, TCS or HDFCBANK.`, 'info');
      return;
    }
    this.selectStock(symbol);
    this.desk.notify(`Briefing updated for ${symbol}.`, 'success');
  }

  reportSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.desk.notify(`${file.name} selected. Report analysis will be available when the research API is connected.`, 'info');
  }
}
