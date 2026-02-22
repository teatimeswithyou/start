import { MessageResponse } from '@/components/ai-elements/message'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { getItemById, saveSummaryAndGenerateTags } from '@/data/items'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import {
  Loader2,
  LucideArrowLeft,
  LucideCalendar,
  LucideChevronDown,
  LucideClock,
  LucideExternalLink,
  LucideUser,
  Sparkles,
} from 'lucide-react'
import { useCompletion } from '@ai-sdk/react'
import { toast } from 'sonner'

export const Route = createFileRoute('/dashboard/items/$itemId')({
  component: RouteComponent,
  loader: ({ params }) => getItemById({ data: { id: params.itemId } }),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.title} | Recall`,
      },
      {
        property: 'og:image',
        content: loaderData?.ogImage ?? 'placeholder',
      },
      {
        name: 'twitter:title',
        content: loaderData?.title ?? 'Item Details',
      },
    ],
  }),
})

function RouteComponent() {
  const data = Route.useLoaderData()
  const router = useRouter()

  const { completion, complete, isLoading } = useCompletion({
    initialCompletion: data?.summary ?? undefined,
    api: '/api/ai/summary',
    streamProtocol: 'text',
    body: {
      itemId: data.id,
    },
    onFinish: async (_prompt, completion) => {
      await saveSummaryAndGenerateTags({
        data: {
          id: data.id,
          summary: completion,
        },
      })

      toast.success('Summary generated and saved')
      router.invalidate()
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const handleGenerateSummary = () => {
    if (!data.content) {
      toast.error('No content available')
      return
    }

    complete(data.content)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 w-full">
      <div className="flex justify-start">
        <Link
          to="/dashboard/items"
          className={buttonVariants({
            variant: 'outline',
          })}
        >
          <LucideArrowLeft /> Go Back
        </Link>
      </div>

      <div className="relative aspect-video overflow-hidden w-full rounded-lg bg-muted">
        <img
          src={
            data.ogImage ??
            'https://img.freepik.com/free-photo/abstract-gradient-background-with-grainy-effect_84443-2848.jpg?semt=ais_hybrid&w=740&q=80'
          }
          alt={data.title ?? 'Article image'}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
        />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">
          {data.title ?? 'Untitled'}
        </h1>

        {/* Metadata row */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {data.author && (
            <span className="inline-flex items-center gap-1">
              <LucideUser className="size-3.5" />
              {data.author}
            </span>
          )}

          {data.publishedAt && (
            <span className="inline-flex items-center gap-1">
              <LucideCalendar className="size-3.5" />
              {new Date(data.publishedAt).toLocaleDateString('en-US')}
            </span>
          )}

          {data.createdAt && (
            <span className="inline-flex items-center gap-1">
              <LucideClock className="size-3.5" />
              Saved {new Date(data.createdAt).toLocaleDateString('en-US')}
            </span>
          )}
        </div>

        <a
          href={data.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-primary hover:underline flex items-center gap-1 text-sm"
        >
          View Original
          <LucideExternalLink className="size-3.5" />
        </a>

        {/* Tags */}
        {data.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        )}

        {/* Summary */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-primary mb-3">
                  Summary
                </h2>
                {completion || data?.summary ? (
                  <MessageResponse>{completion}</MessageResponse>
                ) : (
                  <p className="text-muted-foreground italic">
                    {data.content
                      ? 'No summary yet. Generate on with ai'
                      : 'No content available to summarize'}
                  </p>
                )}
              </div>

              {data.content && !data.summary && (
                <Button
                  onClick={handleGenerateSummary}
                  size="sm"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className=" mr-2 size-4 animate-spin" />
                      Generating ...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 size-4" />
                      Generate
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Content Section */}

        {data.content && (
          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button
                variant="outline"
                className="group  w-full justify-between"
              >
                <span className="font-medium">Full Content</span>
                <LucideChevronDown className="group-data-[state=open]:rotate-180 transition-transform duration-200" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Card className="m-2">
                <CardContent>
                  <MessageResponse>{data.content}</MessageResponse>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>
    </div>
  )
}
