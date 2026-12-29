import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface RuntimeConfig {
  environmentLabel: string;
  badgeColor: string;
  bannerMessage: string;
}

interface ApiVersion {
  service: string;
  version: string;
  commitSha: string;
  environment: string;
  logLevel: string;
  maxTicketsPerOrder: number;
  featureBannerText: string;
  hostname: string;
}

interface EventItem {
  id: number;
  title: string;
  venue: string;
  date: string;
  priceUsd: number;
  availableTickets: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="max-width: 960px; margin: 0 auto; padding: 24px;">
      <header style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding-bottom:16px;">
        <div>
          <h1 style="margin:0; font-size:28px;">TicketFlow</h1>
          <p style="margin:4px 0 0; color:#94a3b8;">Build Once, Promote Everywhere — Lesson 03 Lab</p>
        </div>
        <span
          data-testid="env-badge"
          [style.background]="config().badgeColor"
          style="padding:8px 16px; border-radius:999px; font-weight:700; color:#0f172a; letter-spacing:1px;">
          {{ config().environmentLabel }}
        </span>
      </header>

      <div
        data-testid="env-banner"
        style="margin-top:16px; padding:12px 16px; border-radius:8px; background:#1e293b; border-left:4px solid #38bdf8;">
        <strong>Environment Notice:</strong> {{ config().bannerMessage }}
        @if (version()) {
          <span style="margin-left:12px; color:#cbd5e1;">| API Banner: {{ version()!.featureBannerText }}</span>
        }
      </div>

      @if (version()) {
        <section data-testid="version-card" style="margin-top:20px; padding:16px; border-radius:8px; background:#1e293b; display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:12px;">
          <div><small style="color:#94a3b8;">Release Version</small><div data-testid="api-version" style="font-weight:700;">{{ version()!.version }}</div></div>
          <div><small style="color:#94a3b8;">Commit SHA</small><div style="font-family:monospace;">{{ version()!.commitSha }}</div></div>
          <div><small style="color:#94a3b8;">ASP.NET Env</small><div>{{ version()!.environment }}</div></div>
          <div><small style="color:#94a3b8;">Log Level</small><div>{{ version()!.logLevel }}</div></div>
          <div><small style="color:#94a3b8;">Max Tickets/Order</small><div>{{ version()!.maxTicketsPerOrder }}</div></div>
        </section>
      }

      <section style="margin-top:24px;">
        <h2>Upcoming Events</h2>
        @if (error()) {
          <div style="color:#f87171; padding:12px; background:#450a0a; border-radius:8px;">{{ error() }}</div>
        }
        <div style="display:grid; gap:12px;">
          @for (ev of events(); track ev.id) {
            <article data-testid="event-card" style="padding:16px; border-radius:8px; background:#1e293b; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <h3 style="margin:0 0 4px;">{{ ev.title }}</h3>
                <div style="color:#94a3b8; font-size:14px;">{{ ev.venue }} • {{ ev.date }}</div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:18px; font-weight:700; color:#38bdf8;">\${{ ev.priceUsd }}</div>
                <small style="color:#94a3b8;">{{ ev.availableTickets }} left</small>
              </div>
            </article>
          }
        </div>
      </section>
    </div>
  `
})
export class AppComponent implements OnInit {
  config = signal<RuntimeConfig>({
    environmentLabel: 'LOCAL',
    badgeColor: '#94a3b8',
    bannerMessage: 'Loading runtime configuration...'
  });
  version = signal<ApiVersion | null>(null);
  events = signal<EventItem[]>([]);
  error = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      const cfgResp = await fetch('/assets/config/config.json', { cache: 'no-store' });
      if (cfgResp.ok) {
        this.config.set(await cfgResp.json());
      }
    } catch {
      // keep default local badge
    }

    try {
      const [verResp, evResp] = await Promise.all([
        fetch('/api/version', { cache: 'no-store' }),
        fetch('/api/events', { cache: 'no-store' })
      ]);
      if (!verResp.ok || !evResp.ok) {
        throw new Error('Failed to load TicketFlow API data.');
      }
      this.version.set(await verResp.json());
      this.events.set(await evResp.json());
    } catch (e: unknown) {
      this.error.set(e instanceof Error ? e.message : 'Unexpected API error');
    }
  }
}
