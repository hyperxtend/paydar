import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, InputAdornment, TextField } from '@mui/material'
import MailOutlineIcon from '@mui/icons-material/MailOutlined'
import { useLogin } from '../../hooks/useAuthMutations'
import { loginSchema, type LoginFormData } from '../../schemas/auth'
import PasswordField from './PasswordField'

export default function LoginForm() {
  const { mutate: login, isPending, isError } = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  const { ref: emailRef, ...emailField } = register('email')
  const { ref: passwordRef, ...passwordField } = register('password')

  return (
    <>
      {isError && (
        <Alert severity="error" sx={{ mt: 3 }}>
          Invalid email or password. Please try again.
        </Alert>
      )}

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit((data) => login(data))}
        sx={{ mt: 3.5, display: 'flex', flexDirection: 'column', gap: 3 }}
      >
        <TextField
          id="login-email"
          type="email"
          label="Email Address"
          autoComplete="email"
          placeholder="you@company.com"
          fullWidth
          inputRef={emailRef}
          {...emailField}
          error={!!errors.email}
          helperText={errors.email?.message}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <MailOutlineIcon />
                </InputAdornment>
              ),
            },
          }}
        />

        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          fullWidth
          inputRef={passwordRef}
          {...passwordField}
          error={!!errors.password}
          helperText={errors.password?.message}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isPending}
          sx={{ mt: 1, py: 1.4, borderRadius: '12px', fontSize: '0.975rem' }}
        >
          {isPending ? 'Signing in…' : 'Login'}
        </Button>
      </Box>
    </>
  )
}
