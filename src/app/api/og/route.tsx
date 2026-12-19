import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { profileContent } from "@/data/profile"
import { projectsContent, type ProjectId } from "@/data/projects"
import { getSiteUrl } from "@/lib/site-url"
import en from "@/messages/en.json"
import vi from "@/messages/vi.json"

export const runtime = "nodejs"

const width = 1200
const height = 630
const gold = "#ffc400"
const white = "#faf9f6"
const muted = "#b6bfce"
const host = getSiteUrl().hostname.replace(/^www\./, "")

// Static Latin and Vietnamese instances of the site's variable Lexend font.
// Satori needs a separate font file for each weight.
const fonts = Promise.all(
  (
    [
      { file: "Lexend-OG-480.ttf", weight: 400 },
      { file: "Lexend-OG-730.ttf", weight: 700 },
    ] as const
  ).map(async ({ file, weight }) => ({
    name: "Lexend",
    data: await readFile(join(process.cwd(), "src/fonts", file)),
    weight,
    style: "normal" as const,
  }))
)

// Pre-rendered frames from chapter-particles.ts. No WebGL or network calls
// are needed when a social crawler requests an image.
async function artwork(scene: "atom" | "stack" | ProjectId) {
  const bytes = await readFile(join(process.cwd(), "src/app/api/og/artwork", scene + ".jpg"))
  return `data:image/jpeg;base64,${bytes.toString("base64")}`
}

async function localImage(path: string) {
  const bytes = await readFile(join(process.cwd(), "public", path))
  const type = path.endsWith(".png") ? "png" : "jpeg"
  return `data:image/${type};base64,${bytes.toString("base64")}`
}

function Identity({ name, label, photo }: { name: string; label: string; photo?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img elements
        <img
          src={photo}
          alt=""
          width={72}
          height={72}
          style={{ objectFit: "cover", borderRadius: 36, border: `2px solid ${gold}` }}
        />
      ) : (
        <div
          style={{
            width: 15,
            height: 15,
            borderRadius: 8,
            background: gold,
            boxShadow: "0 0 18px #ffbf00",
          }}
        />
      )}
      <span style={{ fontSize: 29, fontWeight: 700, letterSpacing: "-0.035em" }}>{name}</span>
      <div style={{ width: 2, height: 24, background: "#48505f" }} />
      <span style={{ fontSize: 22, color: muted }}>{label}</span>
    </div>
  )
}

function Headline({ text, accent, size }: { text: string; accent?: string; size: number }) {
  // Keep compound phrases intact when Satori wraps a line.
  const words = text
    .replace("web systems", "web\u00a0systems")
    .replace("ứng dụng", "ứng\u00a0dụng")
    .split(/ +/)

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        columnGap: size * 0.24,
        rowGap: size * 0.05,
        fontSize: size,
        fontWeight: 700,
        letterSpacing: "-0.045em",
        lineHeight: 1.05,
      }}
    >
      {words.map((word, i) =>
        accent && word.replace(/\.$/, "") === accent ? (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <span
              style={{
                display: "flex",
                padding: "0 8px",
                borderRadius: 3,
                color: "#090a0e",
                background: gold,
                boxShadow: "0 5px 30px -9px rgba(255,191,0,0.64)",
              }}
            >
              {accent}
            </span>
            {word.slice(accent.length)}
          </div>
        ) : (
          <span key={i}>{word}</span>
        )
      )}
    </div>
  )
}

function Footer({ location }: { location: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 22, color: muted }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={gold} strokeWidth="2">
        <path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
      <span>{location}</span>
      <div style={{ width: 42, height: 1, margin: "0 6px", background: "#647083" }} />
      <span style={{ color: white }}>{host}</span>
    </div>
  )
}

function ProjectLogo({ src }: { src: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 820,
        top: 235,
        width: 160,
        height: 160,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: white,
        borderRadius: 28,
        boxShadow: "0 14px 45px rgba(0,0,0,0.6)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img elements */}
      <img src={src} alt="" width={124} height={124} style={{ objectFit: "contain" }} />
    </div>
  )
}

function limit(value: string, length: number) {
  return value.length > length ? value.slice(0, length - 1).trimEnd() + "…" : value
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const locale = params.get("locale") === "vi" ? "vi" : "en"
  const messages = locale === "vi" ? vi : en
  const path = params.get("path")?.replace(/\/+$/, "") || "/"
  const index = projectsContent.findIndex((item) => path === `/projects/${item.id}`)
  const project = projectsContent[index]
  const cv = path === "/cv"
  const [background, image, faces] = await Promise.all([
    artwork(project?.id ?? (cv ? "stack" : "atom")),
    project ? localImage(project.icon) : cv ? localImage("/profile/bang.jpg") : undefined,
    fonts,
  ])

  const name = profileContent.name[locale]
  const role = profileContent.role[locale]
  const { hero } = messages
  let label: string = role
  let title = hero.headline
  let accent: string | undefined = hero.headlineAccent
  let size = locale === "vi" ? 74 : 54
  let description: string | undefined
  let kicker: string | undefined

  if (project) {
    const copy = messages.projects.items[project.id]
    label = `${messages.projects.caseStudyLabel} / ${String(index + 1).padStart(2, "0")}`
    title = project.id === "uctalent" ? "UCTalent" : copy.title
    size = title.length > 10 ? 78 : 94
    accent = undefined
    kicker = copy.descriptor
    description = copy.outcome
  } else if (cv) {
    label = messages.metadata.cv.title
    title = role
    accent = role.split(" ")[0]
    size = 94
    description = hero.technologies
  } else if (path !== "/") {
    label = "Portfolio"
    title = limit(params.get("title")?.trim() || name, 50)
    accent = undefined
    size = title.length > 30 ? 46 : 62
    description = limit(params.get("description")?.trim() || role, 100)
  }

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width,
        height,
        position: "relative",
        overflow: "hidden",
        background: "#06070b",
        fontFamily: "Lexend",
        color: white,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img elements */}
      <img
        src={background}
        alt=""
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      {project && image ? <ProjectLogo src={image} /> : null}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 672,
          padding: "54px 0 52px 64px",
        }}
      >
        <Identity name={name} label={label} photo={cv ? image : undefined} />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {kicker ? <span style={{ fontSize: 24, color: gold }}>{kicker}</span> : null}
          <Headline text={title} accent={accent} size={size} />
          {description ? (
            <div
              style={{ display: "flex", width: 548, fontSize: 28, lineHeight: 1.35, color: muted }}
            >
              {description}
            </div>
          ) : null}
        </div>
        <Footer location={hero.location} />
      </div>
    </div>,
    {
      width,
      height,
      fonts: faces,
      headers: {
        "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  )
}
