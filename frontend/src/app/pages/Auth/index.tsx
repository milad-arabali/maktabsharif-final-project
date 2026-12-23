import {Link} from "react-router";
import {useTranslation} from "react-i18next";
import {EnvelopeIcon, LockClosedIcon} from "@heroicons/react/24/outline";
import {yupResolver} from "@hookform/resolvers/yup";
import {useForm} from "react-hook-form";

import {Button, Card, Checkbox, Input, InputErrorMsg} from "@/components/ui";
import {useAuthContext} from "@/app/contexts/auth/context";
import {AuthFormValues, schema} from "./schema";
import {Page} from "@/components/shared/Page";
import {ThemeToggle} from "@/components/template/ThemeToggle";
import {LanguageSelector} from "@/components/template/LanguageSelector";
import logoImage from "@/assets/logo.png";

export default function SignIn() {
    const {t} = useTranslation();
    const {login, errorMessage} = useAuthContext();
    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm({
        mode: "all",
        resolver: yupResolver(schema),
    });

    const onSubmit = (data: AuthFormValues) => {
        login({
            username: data.username,
            password: data.password,
        }).catch(() => {});
    };

    return (
        <Page title={t("auth.login.pageTitle")}>
            <main className="min-h-100vh relative grid w-full grow grid-cols-1 place-items-center">
                <div className="absolute top-4 end-4 flex items-center gap-2">
                    <ThemeToggle />
                    <LanguageSelector />
                </div>
                <div className="w-full max-w-[26rem] p-4 sm:px-5">
                    <div className="text-center">
                        <img src={logoImage} alt={t("common.appName")} className="mx-auto size-16 object-contain"/>
                        <div className="mt-4">
                            <h2 className="text-2xl font-semibold text-gray-600 dark:text-dark-100">
                                {t("common.appName")}
                            </h2>
                            <p className="text-gray-400 dark:text-dark-300">
                                {t("auth.login.subtitle")}
                            </p>
                        </div>
                    </div>
                    <Card className="mt-5 rounded-lg p-5 lg:p-7">
                        <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
                            <div className="space-y-4">
                                <Input
                                    label={t("auth.login.username")}
                                    placeholder={t("auth.login.usernamePlaceholder")}
                                    prefix={
                                        <EnvelopeIcon
                                            className="size-5 transition-colors duration-200"
                                            strokeWidth="1"
                                        />
                                    }
                                    {...register("username")}
                                    error={errors?.username?.message}
                                />
                                <Input
                                    label={t("auth.login.password")}
                                    placeholder={t("auth.login.passwordPlaceholder")}
                                    type="password"
                                    prefix={
                                        <LockClosedIcon
                                            className="size-5 transition-colors duration-200"
                                            strokeWidth="1"
                                        />
                                    }
                                    {...register("password")}
                                    error={errors?.password?.message}
                                />
                            </div>

                            <div className="mt-2">
                                <InputErrorMsg
                                    when={(errorMessage && errorMessage !== "") as boolean}
                                >
                                    {errorMessage}
                                </InputErrorMsg>
                            </div>

                            <div className="mt-4 flex items-center justify-between space-x-2">
                                <Checkbox label={t("auth.login.rememberMe")}/>
                            </div>

                            <Button type="submit" className="mt-5 w-full" color="primary">
                                {t("auth.login.submit")}
                            </Button>

                            <div className="text-center pt-4">
                                <span className="text-xs text-gray-500 dark:text-dark-300">
                                    {t("auth.login.noAccount")}{" "}
                                </span>
                                <Link to="/register" className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400">
                                    {t("auth.login.registerLink")}
                                </Link>
                            </div>
                        </form>
                    </Card>
                    <div className="mt-8 flex justify-center text-xs text-gray-400 dark:text-dark-300">
                        <a href="##">اعلان حریم خصوصی</a>
                        <div className="mx-2.5 my-0.5 w-px bg-gray-200 dark:bg-dark-500"></div>
                        <a href="##">شرایط سرویس</a>
                    </div>
                </div>
            </main>
        </Page>

    );
}
