import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { searchSchema } from '@/schemas/import'
import { Field, FieldLabel, FieldError } from '@/components/ui/field'
import { useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { LucideLoader2, LucideSearch, LucideSparkles } from 'lucide-react'
import { useState, useTransition } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  bulkScrapeUrlsFn,
  searchWebFn,
  type BulkScrapeProgress,
} from '@/data/items'
import type { SearchResultWeb } from '@mendable/firecrawl-js'
import { toast } from 'sonner'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'

export const Route = createFileRoute('/dashboard/discover')({
  component: RouteComponent,
})

function RouteComponent() {
  const [isPending, startTransition] = useTransition()
  const [results, setResults] = useState<SearchResultWeb[]>([])

  const [bulkIsPending, startBulkTransition] = useTransition()
  const [selectedUrls, setSelectedUrls] = useState<Set<string>>(new Set())
  const [progress, setProgress] = useState<BulkScrapeProgress | null>(null)

  const allSelected = selectedUrls.size === results.length

  const handleSelectAll = () => {
    if (allSelected) {
      return setSelectedUrls(new Set())
    }

    setSelectedUrls(new Set(results.map((link) => link.url)))
  }

  const handleSelect = (url: string) => {
    const newSelected = new Set(selectedUrls)

    if (newSelected.has(url)) {
      newSelected.delete(url)
    } else {
      newSelected.add(url)
    }
    return setSelectedUrls(newSelected)
  }

  const handleBulkImport = () => {
    startBulkTransition(async () => {
      if (selectedUrls.size === 0) {
        toast.error('Please select at least 1 url')
        return
      }

      setProgress({
        completed: 0,
        total: selectedUrls.size,
        url: '',
        status: 'success',
      })

      let successCount = 0
      let failedCount = 0

      for await (const update of await bulkScrapeUrlsFn({
        data: { urls: Array.from(selectedUrls) },
      })) {
        setProgress(update)

        if (update.status === 'success') {
          successCount += 1
        } else {
          failedCount += 1
        }
      }

      setProgress(null)

      if (failedCount > 0) {
        toast.success(`Import ${successCount} Urls (${failedCount} failed)`)
      } else {
        toast.success(`Successfully imported ${selectedUrls.size} URLs`)
      }
    })
  }

  const form = useForm({
    defaultValues: {
      query: '',
    },
    validators: {
      onSubmit: searchSchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        const list =
          (await searchWebFn({
            data: value,
          })) ?? []

        setResults(list)
        console.log('value: ', value)
      })
    },
  })

  return (
    <div className="flex flex-1 items-center justify-center py-8">
      <div className="w-full nax-w-2xl space-y-6 px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Discover</h1>
          <p className="text-muted-foreground pt-2">
            Search the web for articles for any topic
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex gap-3 items-center">
              <LucideSparkles className="size-5 text-primary" />
              Topic Search
            </CardTitle>
            <CardDescription>
              Search the web for content and import what you find interesting.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                form.handleSubmit()
              }}
            >
              <FieldGroup>
                <form.Field
                  name="query"
                  children={(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Search Query
                        </FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          placeholder="e.g., React Server Components tutorial"
                          autoComplete="off"
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    )
                  }}
                />

                <Button disabled={isPending} type="submit">
                  {isPending ? (
                    <>
                      <LucideLoader2 className="size-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <LucideSearch className="size-4" /> Search
                    </>
                  )}
                </Button>
              </FieldGroup>
            </form>

            {results.length > 0 && (
              <>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">
                      Found {results.length} URLs
                    </p>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSelectAll}
                    >
                      {allSelected ? 'Deselect all' : 'Select all'}
                    </Button>
                  </div>

                  <div className="max-h-80 space-y-2 overflow-y-auto rounded-md border p-4">
                    {results.map((link) => (
                      <label
                        key={link.url}
                        className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-md p-2"
                      >
                        <Checkbox
                          checked={selectedUrls.has(link.url)}
                          onCheckedChange={() => handleSelect(link.url)}
                          className="mt-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate">
                            {link.title ?? 'Title has not been found'}
                          </p>
                          <p className="text-muted-foreground text-sm truncate">
                            {link.description ??
                              'Description has not been found'}
                          </p>
                          <p className="text-muted-foreground truncate text-xs">
                            {link.url}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                  {progress && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          Importing: {progress.completed} / {progress.total}
                        </span>

                        <span className="font-medium">
                          {Math.round(progress.completed / progress.total) *
                            100}
                        </span>
                      </div>
                      <Progress
                        value={(progress.completed / progress.total) * 100}
                      />
                    </div>
                  )}
                  <Button
                    disabled={bulkIsPending}
                    onClick={handleBulkImport}
                    className="w-full"
                  >
                    {bulkIsPending ? (
                      <>
                        <LucideLoader2 className="size-4 animate-spin" />
                        {progress
                          ? `Import ${progress.completed}/${progress.total}...`
                          : 'Starting...'}
                      </>
                    ) : (
                      `Import ${selectedUrls.size} URLs`
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
