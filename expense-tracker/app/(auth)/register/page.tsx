'use client'
import { useState } from 'react'
import { registerAction } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ParallaxBackground } from '@/components/shared/ParallaxBackground'
import { TiltCard } from '@/components/shared/TiltCard'
import Link from 'next/link'

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await registerAction(formData)
    if (result?.error) { setError(result.error); setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <ParallaxBackground />

      <TiltCard intensity={8} className="w-full max-w-md">
        <Card className="w-full backdrop-blur-sm bg-card/80 border-white/10 shadow-2xl">
          <CardHeader className="text-center">
            <div className="text-4xl mb-2">💸</div>
            <CardTitle className="text-2xl">Create account</CardTitle>
            <CardDescription>Start tracking your expenses today</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required className="min-h-[44px] bg-background/60 backdrop-blur-sm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" minLength={6} required className="min-h-[44px] bg-background/60 backdrop-blur-sm" />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full min-h-[44px]" disabled={loading}>
                {loading ? 'Creating account...' : 'Create account'}
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Have an account?{' '}
              <Link href="/login" className="text-primary underline underline-offset-4">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </TiltCard>
    </div>
  )
}
