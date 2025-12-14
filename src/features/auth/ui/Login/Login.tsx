import { selectCaptchaUrl, selectThemeMode, setCaptchaUrlAC, setIsLoggedInAC } from "@/app/app-slice"
import { AUTH_TOKEN } from "@/common/constants"
import { ResultCode } from "@/common/enums"
import { useAppDispatch, useAppSelector } from "@/common/hooks"
import { getTheme } from "@/common/theme"
import { useLazyGetCaptchaUrlQuery, useLoginMutation } from "@/features/auth/api/authApi"
import { type LoginInputs, loginSchema } from "@/features/auth/lib/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import Button from "@mui/material/Button"
import Checkbox from "@mui/material/Checkbox"
import FormControl from "@mui/material/FormControl"
import FormControlLabel from "@mui/material/FormControlLabel"
import FormGroup from "@mui/material/FormGroup"
import FormLabel from "@mui/material/FormLabel"
import Grid from "@mui/material/Grid"
import TextField from "@mui/material/TextField"
import { Controller, type SubmitHandler, useForm } from "react-hook-form"
import styles from "./Login.module.css"

export const Login = () => {
  const themeMode = useAppSelector(selectThemeMode)
  const dispatch = useAppDispatch()
  const [login] = useLoginMutation()

  const [getCaptchaUrl] = useLazyGetCaptchaUrlQuery()

  const captchaUrl = useAppSelector(selectCaptchaUrl)

  const theme = getTheme(themeMode)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<LoginInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false, captcha: "" },
  })


  const onSubmit: SubmitHandler<LoginInputs> = (data) => {
    login(data).then((res) => {
      if (res.data?.resultCode === ResultCode.Success) {
        dispatch(setIsLoggedInAC({ isLoggedIn: true }))
        localStorage.setItem(AUTH_TOKEN, res.data.data.token)
        reset()
      } else if (res.data?.resultCode === 10) {
        getCaptchaUrl().then((res) => {
          if (res.data?.url) {
            dispatch(setCaptchaUrlAC({ captchaUrl: res.data.url }))
          }
        })
      }
    })
  }

  return (
    <Grid container justifyContent={"center"}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormControl>
          <FormLabel>
            <p>
              To login get registered
              <a
                style={{ color: theme.palette.primary.main, marginLeft: "5px" }}
                href="https://social-network.samuraijs.com"
                target="_blank"
                rel="noreferrer"
              >
                here
              </a>
            </p>
            <p>or use common test account credentials:</p>
            <p>
              <b>Email:</b> free@samuraijs.com
            </p>
            <p>
              <b>Password:</b> free
            </p>
          </FormLabel>
          <FormGroup>
            <TextField
              value={"dnkdev@outlook.com"}
              label="Email"
              margin="normal"
              error={!!errors.email}
              {...register("email")}
            />
            {/*{errors.email && <span className={styles.errorMessage}>{errors.email.message}</span>}*/}

            <TextField
              value={"6GBRW2ghY9i8.K2"}
              type="password"
              label="Password"
              margin="normal"
              error={!!errors.email}
              {...register("password")}
            />
            {/*{errors.password && <span className={styles.errorMessage}>{errors.password.message}</span>}*/}

            {captchaUrl ? (
              <>
                <img src={captchaUrl} />
                <TextField
                  label="Captcha"
                  margin="normal"
                  error={!!errors.captcha}
                  {...register("captcha", { required: "Введите символы с картинки" })}
                />
                {errors.captcha && <span className={styles.errorMessage}>{errors.captcha.message}</span>}
              </>
            ) : null}

            <FormControlLabel
              label={"Remember me"}
              control={
                <Controller
                  name={"rememberMe"}
                  control={control}
                  render={({ field: { value, ...field } }) => <Checkbox {...field} checked={value} />}
                />
              }
            />

            <Button type="submit" variant="contained" color="primary">
              Login
            </Button>
          </FormGroup>
        </FormControl>
      </form>
    </Grid>
  )
}
