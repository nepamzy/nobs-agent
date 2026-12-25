import type { Metadata } from "next";
import { getNotice, NOTICE_PAGES } from "@/lib/data/notice";
import ui from "@/lib/i18n/ui/en";
import { NoticeForm } from "./notice-form";

export const metadata: Metadata = { title: "Notice on top" };

export default async function NoticePage() {
  return (
    <div className="max-w-2xl">
      <h1 className="display-md">Notice on top</h1>
      <p className="mt-2 mb-6 text-muted">The strip at the very top of every page on the website.</p>
      <div className="glass rounded-2xl p-5 sm:p-7">
        <NoticeForm notice={await getNotice()} usual={ui.banner_accepting} pages={NOTICE_PAGES} />
      </div>
    </div>
  );
}
