import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';

const formSchema = z.object({
  username: z.string().min(1, { message: 'Please enter your username.' }),
  password: z.string().min(1, { message: 'Please enter your password.' }),
  rememberMe: z.boolean().optional(),
});

export type AuthFormValues = z.infer<typeof formSchema>;

interface AuthFormSplitScreenProps {
  logo: React.ReactNode;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  onSubmit: (data: AuthFormValues) => Promise<void>;
  forgotPasswordHref: string;
  createAccountHref: string;
}

/**
 * Responsive split-screen auth form styled for StrataSizer.
 */
export function AuthFormSplitScreen({
  logo,
  title,
  description,
  imageSrc,
  imageAlt,
  onSubmit,
  forgotPasswordHref,
  createAccountHref,
}: AuthFormSplitScreenProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
      rememberMe: false,
    },
  });

  const handleFormSubmit = async (data: AuthFormValues) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      await onSubmit(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Sign in failed. Please try again.';
      setAuthError(message);
      console.error('Submission failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col md:flex-row bg-sand text-ink">
      <div className="absolute top-4 right-4 z-10 md:right-[calc(50%+1rem)]">
        <ThemeToggle />
      </div>
      <div className="flex w-full flex-col items-center justify-center p-8 md:w-1/2">
        <div className="w-full max-w-md">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-6"
          >
            <motion.div variants={itemVariants} className="mb-2">
              {logo}
            </motion.div>
            <motion.div variants={itemVariants} className="text-left space-y-1.5">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
                {title}
              </h1>
              <p className="text-sm text-ink-soft">{description}</p>
            </motion.div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
                <motion.div variants={itemVariants}>
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="admin"
                            autoComplete="username"
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••••••"
                            autoComplete="current-password"
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>

                {authError && (
                  <motion.p
                    variants={itemVariants}
                    className="text-sm font-medium text-destructive"
                    role="alert"
                  >
                    {authError}
                  </motion.p>
                )}

                <motion.div
                  variants={itemVariants}
                  className="flex items-center justify-between gap-3"
                >
                  <FormField
                    control={form.control}
                    name="rememberMe"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) => field.onChange(checked === true)}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormLabel className="font-normal text-ink-soft">Remember Me</FormLabel>
                      </FormItem>
                    )}
                  />
                  <a
                    href={forgotPasswordHref}
                    className="text-sm font-medium text-sea hover:text-sea-bright hover:underline"
                  >
                    Forgotten Password
                  </a>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Continue
                  </Button>
                </motion.div>
              </form>
            </Form>

            <motion.p
              variants={itemVariants}
              className="px-2 text-center text-sm text-ink-soft"
            >
              Don&apos;t have an account?{' '}
              <a
                href={createAccountHref}
                className="font-medium text-sea hover:text-sea-bright hover:underline"
              >
                Create one here
              </a>
              .
            </motion.p>
          </motion.div>
        </div>
      </div>

      <div className="relative hidden w-1/2 md:block overflow-hidden">
        <img src={imageSrc} alt={imageAlt} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-sand via-sand/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-sand/80 via-transparent to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 space-y-2">
          <p className="font-display text-2xl font-extrabold text-ink tracking-tight">
            Strata<span className="text-sea">Sizer</span>
          </p>
          <p className="text-sm text-ink-soft max-w-sm leading-relaxed">
            Philippine EV charging economics — model site profit, payback, and power fit in one
            workspace.
          </p>
        </div>
      </div>
    </div>
  );
}
