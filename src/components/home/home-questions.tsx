import Link from "next/link";
import { QuestionList } from "@/components/question-list";
import { firstQuestions } from "@/lib/data/faq";
import { T } from "@/lib/i18n/language-context";

export function HomeQuestions() {
  return (
    <section className="wrap pb-[clamp(3.5rem,2.4rem+5vw,7rem)]">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h2 className="display-md">
            <T>What people ask first</T>
          </h2>
          <p className="mt-4">
            <Link href="/faq" className="link">
              <T>All questions</T>
            </Link>
          </p>
        </div>
        <QuestionList questions={firstQuestions} />
      </div>
    </section>
  );
}
