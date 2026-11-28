"use client";

import { useState, type ReactNode } from "react";
import { LiveProvider } from "@/components/math/LiveStore";
import { InteractiveFormula, type TokenInfo } from "@/components/math/InteractiveFormula";
import { Tex } from "@/components/math/Tex";
import { Reveal } from "@/components/ui/Reveal";
import { toggleMasteredSlug, useMasteredSlugs } from "@/components/ui/ProgressStore";

export type WhyQA = {
  question: ReactNode;
  answer: ReactNode;
};

export type WorkedExample = {
  title: string;
  tag?: string;
  scenario: ReactNode;
  steps: ReactNode[];
  result: ReactNode;
};

export type FormulaBlock = {
  title: string;
  caption?: string;
  tex: string;
  tokens: Record<string, TokenInfo>;
  why: [WhyQA, ...WhyQA[]];
  examples: [WorkedExample, WorkedExample];
};

export type SubtopicItem = {
  title: string;
  tex?: string;
  body: ReactNode;
};

export type MLApplicationItem = {
  domain: string;
  title: string;
  formulaTex: string;
  description: ReactNode;
};

export type ExerciseLevel = "Cơ bản" | "Vận dụng" | "Nâng cao" | "Ứng dụng ML";

export type ExerciseCardItem = {
  title: string;
  level: ExerciseLevel;
  formulaTex?: string;
  question: ReactNode;
  hint?: ReactNode;
  steps: ReactNode[];
  answer: ReactNode;
};

export type TopicLessonData = {
  slug: string;
  intuition: ReactNode;
  subtopics: SubtopicItem[];
  formulas: FormulaBlock[];
  lab: ReactNode;
  experiments: ReactNode[];
  mlApplications: MLApplicationItem[];
  exercises: [ExerciseCardItem, ExerciseCardItem, ExerciseCardItem, ExerciseCardItem];
  takeaways: ReactNode[];
};

export function P({ children }: { children: ReactNode }) {
  return <p className="my-3.5 text-[16px] leading-[1.82] text-ink-2">{children}</p>;
}

function SectionBlock({
  id,
  index,
  title,
  subtitle,
  children,
}: {
  id: string;
  index: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 py-9 first:pt-4">
      <Reveal>
        <div className="mb-4 flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold text-accent">{index}</span>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">{title}</h2>
        </div>
        {subtitle && <p className="-mt-2.5 mb-5 text-sm text-muted">{subtitle}</p>}
      </Reveal>
      {children}
    </section>
  );
}

function FormulaCard({ item, index }: { item: FormulaBlock; index: number }) {
  const [exIdx, setExIdx] = useState<0 | 1>(0);
  const ex = item.examples[exIdx];

  return (
    <div className="my-7 rounded-3xl border border-line bg-surface p-5 shadow-[0_18px_48px_-36px_rgba(0,0,0,0.28)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-accent-soft font-mono text-xs font-semibold text-accent">
            F{index + 1}
          </span>
          <h3 className="text-lg font-semibold tracking-tight text-ink">{item.title}</h3>
        </div>
        <span className="font-mono text-[11px] text-muted">Rê chuột / bấm ký hiệu để xem ý nghĩa</span>
      </div>

      <InteractiveFormula tex={item.tex} tokens={item.tokens} caption={item.caption} />

      {/* Why Q&As */}
      <div className="mt-5 space-y-3">
        {item.why.map((w, i) => (
          <div key={i} className="rounded-2xl border-l-2 border-accent bg-accent-soft/45 px-4 py-3.5 sm:px-5">
            <div className="flex items-start gap-2 text-[14.5px] font-semibold text-ink">
              <span className="mt-0.5 shrink-0 rounded-md bg-accent px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white">
                Tại sao?
              </span>
              <span>{w.question}</span>
            </div>
            <div className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{w.answer}</div>
          </div>
        ))}
      </div>

      {/* 2 Worked Examples */}
      <div className="mt-6 rounded-2xl border border-line bg-paper/75 p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green" />
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
              2 Ví dụ giải chi tiết
            </span>
          </div>
          <div className="inline-flex rounded-full border border-line bg-paper-2 p-0.5 text-xs">
            {([0, 1] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setExIdx(t)}
                className={`rounded-full px-3 py-1 font-medium transition-all duration-200 ${
                  exIdx === t ? "bg-surface text-ink shadow-2xs" : "text-muted hover:text-ink"
                }`}
              >
                Ví dụ {t + 1}
              </button>
            ))}
          </div>
        </div>

        <div key={exIdx} className="fade-in">
          <div className="flex flex-wrap items-center gap-2">
            {ex.tag && (
              <span className="rounded-full bg-paper-2 px-2 py-0.5 font-mono text-[10px] uppercase text-accent">
                {ex.tag}
              </span>
            )}
            <h4 className="text-[15px] font-semibold text-ink">
              Ví dụ {exIdx + 1}: {ex.title}
            </h4>
          </div>
          <div className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{ex.scenario}</div>
          <ol className="mt-3 space-y-2 border-l border-line pl-4">
            {ex.steps.map((st, sIdx) => (
              <li key={sIdx} className="text-[14px] leading-relaxed text-ink-2">
                <span className="mr-2 font-mono text-xs font-semibold text-accent">B{sIdx + 1}.</span>
                {st}
              </li>
            ))}
          </ol>
          <div className="mt-3.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] text-ink">
            <span className="mr-2 font-mono text-xs font-semibold text-green">⇒ Kết quả:</span>
            {ex.result}
          </div>
        </div>
      </div>
    </div>
  );
}

const levelTone: Record<ExerciseLevel, string> = {
  "Cơ bản": "bg-green/12 text-green",
  "Vận dụng": "bg-accent-soft text-accent",
  "Nâng cao": "bg-coral-soft text-coral",
  "Ứng dụng ML": "bg-purple/15 text-purple",
};

export function CompleteTopic({ data }: { data: TopicLessonData }) {
  const [openEx, setOpenEx] = useState<Record<number, boolean>>({});
  const [openHint, setOpenHint] = useState<Record<number, boolean>>({});
  const mastered = useMasteredSlugs();
  const isDone = mastered.includes(data.slug);

  return (
    <LiveProvider>
      {/* 01. Intuition & Subtopics */}
      <SectionBlock
        id="ban-chat"
        index="01"
        title="Bản chất & Kiến thức toàn diện"
        subtitle="Hiểu ý nghĩa hình học trước khi biến đổi ký hiệu; bổ sung đầy đủ các định lý cốt lõi."
      >
        {data.intuition}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {data.subtopics.map((s, i) => (
            <Reveal key={i} delay={Math.min(i * 55, 165)}>
              <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-ink/25">
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="font-mono text-[11px] text-accent">#{i + 1}</span>
                    <h3 className="text-[15.5px] font-semibold tracking-tight text-ink">{s.title}</h3>
                  </div>
                  <div className="text-[14px] leading-relaxed text-ink-2">{s.body}</div>
                </div>
                {s.tex && (
                  <div className="mt-3.5 overflow-x-auto rounded-xl bg-paper-2/80 px-3 py-2 text-center text-xs">
                    <Tex>{s.tex}</Tex>
                  </div>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </SectionBlock>

      {/* 02. Formulas + Why + 2 Examples */}
      <SectionBlock
        id="cong-thuc"
        index="02"
        title="Công thức · Câu hỏi “Tại sao?” · 2 Ví dụ"
        subtitle="Mỗi công thức giải thích rõ lý do tồn tại và minh họa bằng 2 ví dụ tính toán từng bước."
      >
        {data.formulas.map((f, idx) => (
          <FormulaCard key={idx} item={f} index={idx} />
        ))}
      </SectionBlock>

      {/* 03. Interactive Lab */}
      <SectionBlock
        id="lab"
        index="03"
        title="Phòng Lab Tương tác"
        subtitle="Tự tay điều chỉnh ma trận, kéo vector và kiểm chứng trực tiếp các định lý trên đồ thị."
      >
        {data.lab}
        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {data.experiments.map((exp, idx) => (
            <Reveal key={idx} delay={idx * 60} as="li">
              <div className="group h-full rounded-2xl border border-line bg-surface p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="grid h-5.5 w-5.5 place-items-center rounded-full bg-ink font-mono text-[10.5px] text-paper transition-colors group-hover:bg-accent group-hover:text-white">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-muted">Thử nghiệm Lab</span>
                </div>
                <div className="text-[14px] leading-relaxed text-ink-2">{exp}</div>
              </div>
            </Reveal>
          ))}
        </ol>
      </SectionBlock>

      {/* 04. Real-World Machine Learning Applications */}
      <SectionBlock
        id="ung-dung-ml"
        index="04"
        title="Ứng dụng thực tế trong Machine Learning & AI"
        subtitle="Cách các kiến thức đại số tuyến tính của chương này vận hành bên trong các mô hình học máy hiện đại."
      >
        <div className="grid gap-4 md:grid-cols-3">
          {data.mlApplications.map((app, idx) => (
            <Reveal key={idx} delay={idx * 65}>
              <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/45">
                <div>
                  <span className="inline-block rounded-full bg-paper-2 px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-accent">
                    {app.domain}
                  </span>
                  <h3 className="mt-2.5 text-base font-semibold tracking-tight text-ink">{app.title}</h3>
                  <div className="mt-2 text-[14px] leading-relaxed text-ink-2">{app.description}</div>
                </div>
                <div className="mt-4 overflow-x-auto rounded-xl bg-paper/90 px-3 py-2 text-center text-xs">
                  <Tex>{app.formulaTex}</Tex>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionBlock>

      {/* 05. Balanced 2x2 Exercises */}
      <SectionBlock
        id="bai-tap"
        index="05"
        title="Bài tập Tự luyện & Hướng dẫn giải"
        subtitle="4 dạng bài từ Cơ bản, Vận dụng, Nâng cao đến Ứng dụng ML — tự giải trước khi bấm mở lời giải."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {data.exercises.map((ex, idx) => {
            const open = !!openEx[idx];
            const showH = !!openHint[idx];
            return (
              <Reveal key={idx} delay={idx * 55}>
                <article className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-300 hover:border-ink/25">
                  <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-muted">BÀI 0{idx + 1}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${levelTone[ex.level]}`}>
                          {ex.level}
                        </span>
                      </div>
                      {ex.formulaTex && (
                        <div className="rounded-lg bg-paper-2 px-2 py-0.5 text-[11.5px]">
                          <Tex>{ex.formulaTex}</Tex>
                        </div>
                      )}
                    </div>

                    <h3 className="mt-2.5 text-[15.5px] font-semibold tracking-tight text-ink">{ex.title}</h3>
                    <div className="mt-2 text-[14px] leading-relaxed text-ink-2">{ex.question}</div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOpenEx((m) => ({ ...m, [idx]: !m[idx] }))}
                        aria-expanded={open}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                          open ? "bg-accent text-white" : "bg-ink text-paper hover:bg-accent hover:text-white"
                        }`}
                      >
                        <span>{open ? "Ẩn lời giải" : "Xem hướng dẫn giải"}</span>
                        <span className={`inline-block transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
                          ▾
                        </span>
                      </button>

                      {ex.hint && !open && (
                        <button
                          type="button"
                          onClick={() => setOpenHint((m) => ({ ...m, [idx]: !m[idx] }))}
                          className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-ink-2 hover:text-ink"
                        >
                          {showH ? "Ẩn gợi ý" : "💡 Gợi ý"}
                        </button>
                      )}
                    </div>

                    {showH && !open && ex.hint && (
                      <div className="fade-in mt-3 rounded-xl border border-dashed border-line bg-paper px-3 py-2 text-xs text-ink-2">
                        <strong className="text-ink">Gợi ý: </strong>
                        {ex.hint}
                      </div>
                    )}
                  </div>

                  {open && (
                    <div className="fade-in border-t border-line bg-paper/80 px-5 py-4">
                      <ol className="space-y-2">
                        {ex.steps.map((st, sIdx) => (
                          <li key={sIdx} className="text-[13.5px] leading-relaxed text-ink-2">
                            <span className="mr-1.5 font-mono text-xs font-semibold text-accent">
                              B{sIdx + 1}.
                            </span>
                            {st}
                          </li>
                        ))}
                      </ol>
                      <div className="mt-3 rounded-xl border border-green/35 bg-green/10 px-3.5 py-2.5 text-[13.5px] text-ink">
                        <span className="mr-1.5 font-mono text-xs font-semibold text-green">✓ Đáp số:</span>
                        {ex.answer}
                      </div>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </SectionBlock>

      {/* 06. Takeaways + Completion Toggle */}
      <SectionBlock id="ghi-nho" index="06" title=" Tóm tắt & Đánh dấu Hoàn thành">
        <ul className="space-y-2.5">
          {data.takeaways.map((t, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-ink-2">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span>{t}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
          <div>
            <p className="text-sm font-semibold text-ink">
              {isDone ? "Bạn đã hoàn thành chủ đề này!" : "Đã nắm vững công thức và thử xong Phòng Lab?"}
            </p>
            <p className="text-xs text-muted">
              Tiến độ được lưu tự động trên trình duyệt để bạn dễ theo dõi lộ trình 9 chương.
            </p>
          </div>
          <button
            type="button"
            onClick={() => toggleMasteredSlug(data.slug)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all duration-300 active:scale-95 ${
              isDone
                ? "border border-green/40 bg-green/12 text-green"
                : "bg-ink text-paper hover:bg-accent hover:text-white"
            }`}
          >
            <span>{isDone ? "✓ Đã hoàn thành chương này" : "Đánh dấu hoàn thành ✓"}</span>
          </button>
        </div>
      </SectionBlock>
    </LiveProvider>
  );
}
