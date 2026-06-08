'use client'

import { Mail } from 'lucide-react'
import { Button } from '@/shared/ui'
import Link from 'next/link'

export default function VerifyRequestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl text-center">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <Mail className="w-8 h-8 text-primary" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Check your email
          </h2>
          <p className="text-gray-600 mb-6">
            We sent you a sign-in link. Please check your inbox and
            follow the link to complete authorization.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            If you do not see the email, check your spam folder or try sending
            the request again.
          </p>
        </div>
        <div className="space-y-3">
          <Link href="/auth">
            <Button variant="primary" className="w-full">
              Back to sign in
            </Button>
          </Link>
          <Link href="/">
            <Button variant="ghost" className="w-full">
              Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
