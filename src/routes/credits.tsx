import { createFileRoute, Link } from "@tanstack/react-router";
import { BrandLockup } from "@/components/brand-lockup";
import { Panel } from "@/components/panel";
import { PublicFooter, PublicReturn } from "@/components/public-footer";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { shareMeta } from "@/lib/seo";

const TITLE = "Credits | HaDay";
const DESCRIPTION = "The readers, texts, and open works behind HaDay HebRabbAi Mentor.";

export const Route = createFileRoute("/credits")({
  head: () => ({ meta: shareMeta(TITLE, DESCRIPTION, "/credits"), links: [{ rel: "canonical", href: "https://hebrewmentor.haday.app/credits" }] }),
  component: CreditsPage,
});

function CreditsPage() {
  const { user } = useCurrentUserState();
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <div className="mb-6 flex justify-center">
        <img
          src="/brand-logo.jpg"
          alt="HaDay HebRabbAi Mentor. Read the Word as it is written."
          width={1280}
          height={720}
          className="w-full rounded-[var(--radius-xl)] shadow-[var(--shadow-border)]"
        />
      </div>
      <Panel className="mb-6 flex flex-col items-center text-center">
        <BrandLockup size="hero" linked />
        <div className="mt-4">
          <PublicReturn className="mb-0" />
        </div>
      </Panel>
      <Panel className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">HaDay · BIBL 630</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-ink">Credits</h1>
        <p className="mt-3 max-w-prose text-sm text-muted">
          HaDay is a class tool. The Hebrew you hear and the verses you read come from people and
          projects who put them in the open for study. This page names them.
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">Hebrew reading</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Tanakh chapters are read by <strong className="font-semibold text-ink">Abraham Shmuelof</strong>.
          The recordings are ℗ 1992 Talking Bibles International, used as hosted for study by{" "}
          <a
            className="font-semibold text-primary underline-offset-4 hover:underline"
            href="https://mechon-mamre.org"
            target="_blank"
            rel="noreferrer"
          >
            Mechon Mamre
          </a>
          . Permission to reuse the files for other sites is theirs:{" "}
          <a
            className="font-semibold text-primary underline-offset-4 hover:underline"
            href="https://www.talkingbibles.org"
            target="_blank"
            rel="noreferrer"
          >
            Talking Bibles
          </a>
          . We use them here for class listening and follow-along, not as our own recording.
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">Hebrew text</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The pointed text is the <strong className="font-semibold text-ink">Westminster Leningrad Codex</strong>,
          public domain, by the J. Alan Groves Center. The public word and verse pages use that same text, with no marks removed. We read it through the{" "}
          <a
            className="font-semibold text-primary underline-offset-4 hover:underline"
            href="https://hb.openscriptures.org"
            target="_blank"
            rel="noreferrer"
          >
            Open Scriptures Hebrew Bible
          </a>{" "}
          (morphology CC BY 4.0). Word tags on Tanakh cards (qal, construct, shewa…) come from that morphology.
          The Reading Lab uses Ezra SIL (SIL Open Font License) so the te‘amim can draw. The recorded reading does not.
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">Lexicon</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Lexicon data: Strong's Concordance via Open Scriptures. The dictionary files are marked
          CC-BY-SA by Open Scriptures. Strong's own 1890 and 1894 text is in the public domain. Verse
          numbers on Hebrew words, and the parsing on the word card, come from the Open Scriptures Hebrew
          Bible morphology (CC BY 4.0).
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">English</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Verse English is the <strong className="font-semibold text-ink">World English Bible</strong>, public
          domain. It is a teaching gloss beside the Hebrew, not a replacement for class exegesis.
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">Isolated vocabulary audio</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Where Listen plays a single lemma (not a sentence cut), the clip is from the{" "}
          <strong className="font-semibold text-ink">Open Hebrew Bible Project</strong> by Eliran Wong (CC BY-NC
          4.0). Class Voice-bank recordings play first when the owner has recorded that word.
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">Follow-along timing</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Word highlighting is aligned with the{" "}
          <a
            className="font-semibold text-primary underline-offset-4 hover:underline"
            href="https://montreal-forced-aligner.readthedocs.io"
            target="_blank"
            rel="noreferrer"
          >
            Montreal Forced Aligner
          </a>{" "}
          (Kaldi). The acoustic model is a public English ARPA model used as a teaching aligner, not a claim
          that the reader spoke English.
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">Road music</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Hatikvah on On the road is the instrumental played by the United States Navy Band (1974). The tune is
          Samuel Cohen’s 1888 setting of a much older melody. The tune and that recording are in the public domain.
          Solemn is an original quiet piece made for this class. It is not a hymn and not an anthem.
        </p>
      </Panel>

      <Panel className="mb-3">
        <h2 className="font-display text-2xl font-bold text-ink">What is HaDay’s</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The Grammar Path follows the chapter order of <em>Basics of Biblical Hebrew</em>, 3rd ed. (Pratico & Van Pelt), the class textbook. HaDay HebRabbAi Mentor is not affiliated with the authors or publisher.
          Pictures are original classroom plates, not stock photos. Grammar explanations use public-domain tradition (Gesenius, Davidson) and Tanakh examples — not a photocopy of a copyrighted grammar.
        </p>
      </Panel>

      <Panel className="mt-5 text-center text-sm">
        <Link to="/legal" className="font-semibold text-primary underline-offset-4 hover:underline">
          Privacy and disclaimer
        </Link>
        {" · "}
        {user ? (
          <Link to="/" className="font-semibold text-primary underline-offset-4 hover:underline">
            Back to class
          </Link>
        ) : (
          <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
            Back to sign in
          </Link>
        )}
      </Panel>
      <PublicFooter />
    </main>
  );
}
