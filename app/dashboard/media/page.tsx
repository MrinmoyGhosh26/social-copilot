import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { getOrCreateDbUser } from "@/lib/db/user";

export default async function MediaPage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in");
  }

  const user = await getOrCreateDbUser(clerkId);
  const items = await db.query.mediaAssets.findMany({
    where: eq(mediaAssets.userId, user.id),
    orderBy: [desc(mediaAssets.createdAt)],
  });

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-8 py-5">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Media Library</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All uploaded assets from your compose flow.
          </p>
        </div>
        <Link
          href="/dashboard/compose"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Upload Media
        </Link>
      </header>

      <main className="flex-1 px-8 py-7">
        {items.length === 0 ? (
          <div className="flex h-[60vh] items-center justify-center rounded-xl border border-dashed">
            <p className="text-sm text-muted-foreground">
              No media yet. Upload from the compose page and your files will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border bg-card"
              >
                <div className="aspect-square w-full bg-muted">
                  {item.type === "video" ? (
                    <video src={item.url} className="h-full w-full object-cover" muted />
                  ) : (
                    <img
                      src={item.url}
                      alt="Media asset"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="space-y-1 p-3 text-xs text-muted-foreground">
                  <div className="font-medium uppercase text-foreground">{item.type}</div>
                  <div className="truncate">{item.imagekitFileId}</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
