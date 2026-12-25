import type { Metadata } from "next";
import { Ranking } from "@/components/admin/ranking";
import { VisitsChart } from "@/components/admin/visits-chart";
import { getGA4Summary, isGoogleAnalyticsConfigured, type GA4Summary } from "@/lib/google-analytics-data";

export const metadata: Metadata = { title: "Google Analytics" };

const n = (value: number) => value.toLocaleString("en-NG");

function howLong(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = `${Math.round(seconds % 60)}s`;
  return minutes > 0 ? `${minutes}m ${rest}` : rest;
}

function HowToConnect() {
  return (
    <div className="glass max-w-3xl rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold">Not connected</h2>
      <p className="mt-2 max-w-[62ch] text-muted">
        Our own count works without this. If you also want Google’s numbers here, this has to be done once:
      </p>
      <ol className="mt-4 max-w-[62ch] list-decimal space-y-2 ps-6">
        <li>
          On console.cloud.google.com, open or create a project and turn on the <strong>Google Analytics Data API</strong>.
        </li>
        <li>
          Under IAM &amp; Admin, Service Accounts, create a service account. Then open Keys, Add key, Create new key,
          JSON. A file downloads. Keep it private: it opens your numbers to anyone who has it.
        </li>
        <li>
          On analytics.google.com, open Admin, Property Access Management, and add the <strong>client_email</strong> from
          that file as a Viewer.
        </li>
        <li>
          On vercel.com, open the project, Settings, Environment Variables, and add three values yourself:{" "}
          <strong>GOOGLE_ANALYTICS_PROPERTY_ID</strong> (the number under Admin, Property details),{" "}
          <strong>GOOGLE_ANALYTICS_CLIENT_EMAIL</strong> and <strong>GOOGLE_ANALYTICS_PRIVATE_KEY</strong> (both from the
          file). Then deploy again.
        </li>
      </ol>
      <p className="mt-4 font-semibold">Never send the file or the private key to anyone in a message.</p>
    </div>
  );
}

export default async function GoogleAnalyticsPage() {
  if (!isGoogleAnalyticsConfigured()) return <HowToConnect />;

  let data: GA4Summary;
  try {
    data = await getGA4Summary();
  } catch (err) {
    console.error("[google analytics]", err);
    return (
      <div className="glass max-w-3xl rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold">Google did not answer</h2>
        <p className="mt-2 max-w-[62ch] text-muted">
          Load this page again in a minute. If it stays like this, the key or the access given to it may have changed.
        </p>
        <p className="mt-3 break-words text-bad">{err instanceof Error ? err.message : "No reason given."}</p>
      </div>
    );
  }

  const numbers = [
    { label: "people on the site right now", value: n(data.realtimeActiveUsers) },
    { label: "people", value: n(data.activeUsers28d) },
    { label: "of them new", value: n(data.newUsers28d) },
    { label: "visits", value: n(data.sessions28d) },
    { label: "pages opened", value: n(data.pageViews28d) },
    { label: "of visits did something", value: `${data.engagementRate28d.toFixed(0)}%` },
    { label: "for one visit", value: howLong(data.avgEngagementTimeSec) },
  ];
  const lists = [
    { title: "What they open", rows: data.topPages.map((p) => ({ name: p.path, visits: p.views })) },
    { title: "How they came", rows: data.channels.map((c) => ({ name: c.channel, visits: c.sessions })) },
    { title: "On what", rows: data.devices.map((d) => ({ name: d.device, visits: d.users })) },
    { title: "From which country", rows: data.countries.map((c) => ({ name: c.country, visits: c.users })) },
  ];

  return (
    <div className="grid gap-5">
      <p className="text-muted">Google’s numbers for the last 28 days.</p>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {numbers.map((number) => (
          <li key={number.label} className="glass rounded-2xl p-5">
            <p className="text-3xl font-bold tabular-nums">{number.value}</p>
            <p className="text-muted">{number.label}</p>
          </li>
        ))}
      </ul>
      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-7 text-xl font-bold">People a day, the last 30 days</h2>
        <VisitsChart
          days={data.dailyTrend.map((d) => ({
            day: `${d.date.slice(0, 4)}-${d.date.slice(4, 6)}-${d.date.slice(6, 8)}`,
            visits: d.activeUsers,
          }))}
        />
      </section>
      <div className="grid gap-5 lg:grid-cols-2">
        {lists.map((list) => (
          <section key={list.title} className="glass rounded-2xl p-5 sm:p-6">
            <h2 className="mb-5 text-xl font-bold">{list.title}</h2>
            <Ranking rows={list.rows} empty="Nothing in this time." />
          </section>
        ))}
      </div>
    </div>
  );
}
