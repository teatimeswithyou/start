import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getItemsFn } from '@/data/items'
import { ItemStatus } from '@/generated/prisma/enums'
import { copyToClipboard } from '@/lib/clipboard'
import {
  createFileRoute,
  Link,
  stripSearchParams,
  useNavigate,
} from '@tanstack/react-router'
import { LucideCopy, LucideInbox } from 'lucide-react'
import z from 'zod'
import { zodValidator } from '@tanstack/zod-adapter'
import { Suspense, use, useEffect, useState, type ChangeEvent } from 'react'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'

const ALL = 'all' as const

const itemsSearchSchema = z.object({
  q: z.string().default(''),
  status: z.union([z.literal(ALL), z.enum(ItemStatus)]).default(ALL),
})

type ItemsSearchType = z.infer<typeof itemsSearchSchema>

const defaultValues = {
  q: '',
  status: ALL,
}

export const Route = createFileRoute('/dashboard/items/')({
  component: RouteComponent,
  loader: () => ({
    itemsPromise: getItemsFn(),
  }),
  validateSearch: zodValidator(itemsSearchSchema),
  search: {
    middlewares: [stripSearchParams(defaultValues)],
  },
  head: () => ({
    meta: [
      {
        title: 'Saved items',
      },
      {
        property: 'og:title',
        content: 'Saved Items',
      },
    ],
  }),
})

const ItemsGridSkeleton = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {[1, 2, 3, 4].map((item) => (
        <Card key={item} className="overflow-hidden pt-0">
          <Skeleton className="aspect-video w-full" />
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="size-8 rounded-md" />
            </div>

            <Skeleton className="h-6 w-full" />

            <Skeleton className="h-4 w-40" />
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}

const ItemsList = ({
  q,
  status,
  data,
}: {
  q: ItemsSearchType['q']
  status: ItemsSearchType['status']
  data: ReturnType<typeof getItemsFn>
}) => {
  const items = use(data)

  const filteredItems = items.filter((item) => {
    const matchesQuery =
      q === '' ||
      item.title?.toLowerCase().includes(q.toLowerCase()) ||
      item.tags.some((tag) => tag.toLowerCase().includes(q.toLowerCase()))

    const matchesStatus = status === ALL || item.status === status

    return matchesQuery && matchesStatus
  })

  if (filteredItems.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <LucideInbox className="size-12" />
          </EmptyMedia>
          <EmptyTitle>
            {items.length === 0 ? 'No Items saved yet' : 'No items found'}
          </EmptyTitle>
          <EmptyDescription>
            {items.length === 0
              ? 'Import a Url to get started with saving your content'
              : 'No items match your current search filters'}
          </EmptyDescription>
        </EmptyHeader>
        {items.length > 0 && (
          <EmptyContent>
            <Link className={buttonVariants()} to="/dashboard/import">
              Import URL
            </Link>
          </EmptyContent>
        )}
      </Empty>
    )
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {filteredItems.map((item) => (
          <Card
            key={item.id}
            className="group overflow-hidden transition-all hover:shadow-lg pt-0"
          >
            <Link
              to="/dashboard/items/$itemId"
              params={{
                itemId: item.id,
              }}
              className="block"
            >
              <div className="aspect-video w-full overflow-hidden bg-muted">
                <img
                  src={
                    item.ogImage ??
                    'https://img.freepik.com/free-photo/abstract-gradient-background-with-grainy-effect_84443-2848.jpg?semt=ais_hybrid&w=740&q=80'
                  }
                  alt={item.title ?? 'Article thumbnail'}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>

              <CardHeader className="space-y-3 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      item.status === 'COMPLETED' ? 'default' : 'secondary'
                    }
                  >
                    {item.status.toLowerCase()}
                  </Badge>
                  <Button
                    onClick={async (e) => {
                      e.preventDefault()

                      await copyToClipboard(item.url)
                    }}
                    size="icon"
                    variant="outline"
                    className="size-8"
                  >
                    <LucideCopy className="size-4" />
                  </Button>
                </div>
                <CardTitle className="line-clamp-2 text-xl leading-snug group-hover:text-primary transition-colors">
                  {item.title}
                </CardTitle>

                {item.author && (
                  <p className="text-xs text-muted-foreground">{item.author}</p>
                )}

                {item.summary && (
                  <>
                    <CardDescription className="line-clamp-3 text-sm">
                      {item.summary}
                    </CardDescription>
                  </>
                )}

                {/* Tags */}
                {item.tags.length > 0 && (
                  <>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {item.tags.slice(0, 4).map((tag) => (
                        <Badge variant="secondary" key={tag}>
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </>
                )}
              </CardHeader>
            </Link>
          </Card>
        ))}
      </div>
    </>
  )
}

function RouteComponent() {
  const { itemsPromise } = Route.useLoaderData()
  const navigate = useNavigate({ from: Route.fullPath })
  const { q, status } = Route.useSearch()

  const [searchInput, setSearchInput] = useState(q)
  // const [searchInput, setSearchInput] = useState(q)

  useEffect(() => {
    if (searchInput === q) return

    const timeOutId = setTimeout(() => {
      navigate({ search: (prev) => ({ ...prev, q: searchInput }) })
    }, 300)

    return () => clearTimeout(timeOutId)
  }, [navigate, searchInput])

  const onChangeSearch = ({
    target: { value },
  }: ChangeEvent<HTMLInputElement>) => {
    setSearchInput(value)
  }

  return (
    <div className="flex flex-col flex-1 gap-6">
      <div>
        <h1 className="text-2xl font-bold">Saved Items</h1>
        <p className="text-muted-foreground">Your saved articles and content</p>
      </div>

      {/* Search and filter controls */}
      <div className="flex gap-4 mb-1">
        <Input
          value={searchInput}
          onChange={onChangeSearch}
          placeholder="Search by title or tags"
        />
        <Select
          value={status}
          onValueChange={(value) =>
            navigate({
              search: (prev) => ({
                ...prev,
                status: value as typeof status,
              }),
            })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {Object.values(ItemStatus).map((status) => (
              <SelectItem key={status} value={status}>
                {status.charAt(0).toUpperCase() +
                  status.slice(1).toLocaleLowerCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Suspense fallback={<ItemsGridSkeleton />}>
        <ItemsList data={itemsPromise} q={q} status={status} />
      </Suspense>
    </div>
  )
}
