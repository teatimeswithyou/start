import { MessageResponse } from '@/components/ai-elements/message'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { getItemById } from '@/data/items'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  LucideArrowLeft,
  LucideCalendar,
  LucideChevronDown,
  LucideClock,
  LucideExternalLink,
  LucideUser,
} from 'lucide-react'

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
      {data.ogImage && (
        <div className="relative aspect-video overflow-hidden w-full rounded-lg bg-muted">
          <img
            src={data.ogImage}
            alt={data.title ?? 'Article image'}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </div>
      )}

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
        <p>hey this is for summary</p>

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
