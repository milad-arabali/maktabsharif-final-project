// Local Imports
import {Progress} from "@/components/ui";
import logoImage from '@/assets/logo.png'
// ----------------------------------------------------------------------

export function SplashScreen() {
    return (
        <>
            <div className="fixed grid h-full w-full place-content-center">

                <img src={logoImage} alt="logo"  className="size-32" />
                <Progress
                    color="primary"
                    isIndeterminate
                    animationDuration="1s"
                    className="mt-2 h-1"
                />
            </div>
        </>
    );
}
