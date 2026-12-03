import { getTranslations } from "next-intl/server"

/** Sample pipeline — an illustration of the Smart ATS, not real candidates. */
const COLUMNS = [
  {
    key: "applied",
    count: 12,
    cards: [
      { name: "Trần Minh Khoa", meta: "Backend · NestJS", score: 86, referred: true, marked: true },
      { name: "Lê Thu Hà", meta: "Fullstack · Node, PostgreSQL", score: 79 },
    ],
  },
  {
    key: "screening",
    count: 5,
    cards: [{ name: "Phạm Quốc Huy", meta: "Backend · Go, Redis", score: 74, referred: true }],
  },
  {
    key: "interview",
    count: 2,
    cards: [{ name: "Võ Ngọc Anh", meta: "Backend · NestJS, GraphQL", slot: true }],
  },
  {
    key: "offer",
    count: 1,
    cards: [{ name: "Đỗ Hải Nam", meta: "Backend", warranty: true }],
  },
] as const

type Card = {
  name: string
  meta: string
  score?: number
  referred?: boolean
  marked?: boolean
  slot?: boolean
  warranty?: boolean
}

export async function AtsMockup() {
  const t = await getTranslations("editorial.projects.mock")

  return (
    <div className="border border-ed-ink bg-ed-raised shadow-[0_24px_48px_-24px_rgb(28_27_24/0.35)]">
      <div className="flex items-center gap-3 border-b border-ed-rule px-3.5 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2.5 rounded-full border border-ed-ink/35" />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate rounded-md bg-ed-ink/5 px-2.5 py-1 font-ed-mono text-xs text-ed-ink-2">
          business.uctalent.io/jobs/backend-nestjs/pipeline
        </span>
      </div>
      <div className="flex flex-col gap-4 overflow-x-auto p-5 text-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <p className="text-lg font-semibold">
            {t("job")} <span className="text-sm font-normal text-ed-ink-2">· {t("open")}</span>
          </p>
          <p className="font-ed-mono text-xs text-ed-ink-2">{t("sort")}</p>
        </div>
        <div className="grid min-w-[760px] grid-cols-4 gap-3">
          {COLUMNS.map((column) => (
            <div key={column.key} className="flex flex-col gap-2 rounded-lg bg-ed-ink/[0.04] p-2.5">
              <p className="flex justify-between font-medium">
                {t(column.key)}
                <span className="font-ed-mono text-ed-ink-2 tabular-nums">{column.count}</span>
              </p>
              {(column.cards as readonly Card[]).map((card) => (
                <div
                  key={card.name}
                  className="flex flex-col gap-1 rounded-md border border-ed-ink/12 bg-ed-paper p-2.5"
                >
                  <span className="font-medium">{card.name}</span>
                  <span className="text-[13px] text-ed-ink-2">{card.meta}</span>
                  <span className="font-ed-mono text-xs">
                    {card.score ? (
                      <span className={card.marked ? "ed-marker" : undefined}>
                        {t("match", { score: card.score })}
                      </span>
                    ) : null}
                    {card.referred ? ` · ${t("referred")}` : null}
                    {card.slot ? t("slot") : null}
                    {card.warranty ? t("warranty") : null}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
