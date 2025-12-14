"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

const formSchema = z.object({
    cottage_id: z.string().min(1, "Cottage is required"),
    start_date: z.string().refine((date) => new Date(date) > new Date(), {
        message: "Start date must be in the future",
    }),
    end_date: z.string(),
}).refine((data) => new Date(data.end_date) > new Date(data.start_date), {
    message: "End date must be after start date",
    path: ["end_date"],
})

export function BookingForm() {
    const supabase = createClient()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            cottage_id: "",
            start_date: "",
            end_date: "",
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                toast.error("You must be logged in to book.")
                return
            }

            const { error } = await supabase.from("bookings").insert({
                user_id: user.id,
                cottage_id: values.cottage_id,
                start_date: values.start_date,
                end_date: values.end_date,
                status: "pending",
            })

            if (error) throw error

            toast.success("Booking request submitted!")
            form.reset()
        } catch (error) {
            console.error(error)
            toast.error("Failed to submit booking.")
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                    control={form.control}
                    name="cottage_id"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Cottage ID</FormLabel>
                            <FormControl>
                                <Input placeholder="Cottage ID" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="start_date"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Start Date</FormLabel>
                            <FormControl>
                                <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="end_date"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>End Date</FormLabel>
                            <FormControl>
                                <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">Book Now</Button>
            </form>
        </Form>
    )
}
