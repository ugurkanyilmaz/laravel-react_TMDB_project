import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useNavigate } from "react-router-dom"
import { useState } from "react"

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { MdLock, MdPhone } from "react-icons/md"
import { useAuth } from "@/hooks/useAuth"

const registerSchema = z.object({
  countryCode: z.string().min(1, "Select a country code"),
  phone: z.string().min(7, "Enter a valid phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export default function RegisterPhone() {
  const navigate = useNavigate()
  const { register: registerUser, loading, error, clearError } = useAuth()
  const [successMessage, setSuccessMessage] = useState("")

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      countryCode: "+90",
      phone: "",
      password: "",
    }
  })

  const onSubmit = async (data) => {
    clearError()
    setSuccessMessage("")

    const result = await registerUser(
      data.countryCode,
      data.phone,
      data.password
    )

    if (result.success) {
      setSuccessMessage("Registration successful! Redirecting to sign in...")
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-zinc-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border border-zinc-800 bg-neutral-900/70 backdrop-blur-xl shadow-2xl rounded-2xl">
        <CardHeader className="space-y-2">
          <CardTitle className="text-center text-2xl font-bold tracking-tight text-indigo-600">Sign Up with Phone</CardTitle>
          <CardDescription className="text-center text-zinc-400">
            Create your account in minutes with your phone number.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="p-3 text-sm bg-red-500/10 text-red-400 border border-red-500/40 rounded-md">
                {error}
              </div>
            )}
            {successMessage && (
              <div className="p-3 text-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 rounded-md">
                {successMessage}
              </div>
            )}
            <div>
              <Label htmlFor="phone" className="text-zinc-300">Phone Number</Label>
              <div className="flex items-center gap-2 mt-1.5">
                <Select onValueChange={(val) => setValue("countryCode", val)} defaultValue="+90">
                  <SelectTrigger className="w-[110px] bg-neutral-900 border-zinc-700 text-zinc-100">
                    <SelectValue placeholder="Kod" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="+90">🇹🇷 +90</SelectItem>
                    <SelectItem value="+1">🇺🇸 +1</SelectItem>
                    <SelectItem value="+44">🇬🇧 +44</SelectItem>
                    <SelectItem value="+49">🇩🇪 +49</SelectItem>
                    <SelectItem value="+254">🇰🇪 +254</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center border border-zinc-700 rounded-lg px-2 flex-1 bg-neutral-900">
                  <MdPhone className="text-zinc-400" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="555 123 4567"
                    {...register("phone")}
                    className="border-0 bg-transparent text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-indigo-500/40"
                  />
                </div>
              </div>
              {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
            </div>
            <div>
              <Label htmlFor="password" className="text-zinc-300">Password</Label>
              <div className="flex items-center border border-zinc-700 rounded-lg px-2 mt-1.5 bg-neutral-900">
                <MdLock className="text-zinc-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="******"
                  {...register("password")}
                  className="border-0 bg-transparent text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-indigo-500/40"
                />
              </div>
              {errors.password && <p className="text-sm text-red-400 mt-1">{errors.password.message}</p>}
            </div>
            <Button
              type="submit"
              disabled={loading || isSubmitting}
              className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-900/30"
            >
              {loading || isSubmitting ? "Signing up..." : "Sign Up"}
            </Button>
            <div className="text-center">
              <p className="text-sm text-zinc-400">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-indigo-400 hover:text-indigo-300 underline-offset-4 hover:underline"
                >
                  Sign In
                </button>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
