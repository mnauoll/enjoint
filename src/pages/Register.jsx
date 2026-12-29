import { useState } from "react";
import { EnsureAuthShell } from "../components/auth/AuthShell";
import { useAuthShell } from "../components/auth/authShellContext";
import Step1Account from "../components/registration/steps/Step1Account";
import Step2Verification from "../components/registration/steps/Step2Verification";
import Step3Profile from "../components/registration/steps/Step3Profile";
import Step4PhotoBio from "../components/registration/steps/Step4PhotoBio";
import Step5Interests from "../components/registration/steps/Step5Interests";
import Step6Instagram from "../components/registration/steps/Step6Instagram";
import Step7Location from "../components/registration/steps/Step7Location";
import Step8Notifications from "../components/registration/steps/Step8Notifications";
import { RegistrationHeader } from "../components/registration/RegistrationControls";
import {
  AUTH_CARD_CLASS,
  AUTH_CARD_WIDE_CLASS,
} from "../components/registration/RegistrationUI";
import { apiRequest } from "../api";

const initialFormState = {
  email: "",
  password: "",
  confirmPassword: "",
  username: "",
  age: "",
  gender: "",
  photo: null,
  photoName: "",
  bio: "",
  interests: [],
  instagramConnected: false,
  instagramHandle: "",
  facebookConnected: false,
  facebookHandle: "",
  locationEnabled: true,
  isManualLocation: false,
  city: "",
  coords: null,
  pushEnabled: true,
};

function RegisterContent({ onRegistered, onShowLogin }) {
  const totalSteps = 8;
  const [currentStep, setCurrentStep] = useState(1);
  const [slideDirection, setSlideDirection] = useState("next");
  const [registrationData, setRegistrationData] = useState(initialFormState);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationError, setRegistrationError] = useState("");
  const { isDark, onToggleTheme } = useAuthShell();

  const handleNextStep = (stepData) => {
    if (stepData) {
      setRegistrationData((prev) => ({ ...prev, ...stepData }));
    }
    setSlideDirection("next");
    setCurrentStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setSlideDirection("prev");
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleResetToStep1 = () => {
    setSlideDirection("prev");
    setCurrentStep(1);
    setRegistrationData(initialFormState);
  };

  const handleFinalSubmit = async (notificationsData) => {
    const finalData = { ...registrationData, ...notificationsData };
    setRegistrationData(finalData);
    setRegistrationError("");
    setIsRegistering(true);

    try {
      const result = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: finalData.email,
          password: finalData.password,
          username: finalData.username,
          age: Number(finalData.age),
          gender: finalData.gender,
          bio: finalData.bio,
          photo: finalData.photo,
          interests: finalData.interests,
          instagramHandle: finalData.instagramHandle,
          instagramConnected: finalData.instagramConnected,
          facebookHandle: finalData.facebookHandle,
          facebookConnected: finalData.facebookConnected,
          locationEnabled: finalData.locationEnabled,
          isManualLocation: finalData.isManualLocation,
          city: finalData.city,
          coords: finalData.coords,
          pushEnabled: finalData.pushEnabled,
          emailVerificationToken: finalData.emailVerificationToken,
        }),
      });

      onRegistered({
        ...result,
        user: {
          ...result.user,
          facebookHandle:
            result.user?.facebookHandle || finalData.facebookHandle || "",
          facebookConnected: Boolean(
            result.user?.facebookConnected ?? finalData.facebookConnected,
          ),
        },
      });
    } catch (error) {
      setRegistrationError(error.message);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <>
      <RegistrationHeader
        currentStep={currentStep}
        totalSteps={totalSteps}
        onBack={handlePrevStep}
        onReset={handleResetToStep1}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />

      {/* Белая/Тёмная карточка шага */}
      <div
        key={currentStep}
        data-auth-card=""
        className={`${currentStep === 5 ? AUTH_CARD_WIDE_CLASS : AUTH_CARD_CLASS} ${slideDirection === "next" ? "animate-[card-slide-next_0.55s_cubic-bezier(0.16,1,0.3,1)_forwards]" : "animate-[card-slide-prev_0.55s_cubic-bezier(0.16,1,0.3,1)_forwards]"}`}
      >
        {currentStep === 1 && (
          <Step1Account
            onNext={handleNextStep}
            onShowLogin={onShowLogin}
            initialData={registrationData}
          />
        )}

        {currentStep === 2 && (
          <Step2Verification
            email={registrationData.email}
            onSuccess={handleNextStep}
          />
        )}

        {currentStep === 3 && (
          <Step3Profile
            onNext={handleNextStep}
            initialData={registrationData}
          />
        )}

        {currentStep === 4 && (
          <Step4PhotoBio
            onNext={handleNextStep}
            initialData={registrationData}
          />
        )}

        {currentStep === 5 && (
          <Step5Interests
            onNext={handleNextStep}
            initialData={registrationData}
          />
        )}

        {currentStep === 6 && (
          <Step6Instagram
            onNext={handleNextStep}
            initialData={registrationData}
            username={registrationData.username}
          />
        )}

        {currentStep === 7 && (
          <Step7Location
            onNext={handleNextStep}
            initialData={registrationData}
          />
        )}

        {currentStep === 8 && (
          <Step8Notifications
            onFinish={handleFinalSubmit}
            initialData={registrationData}
            isSubmitting={isRegistering}
            submitError={registrationError}
          />
        )}
      </div>
    </>
  );
}

const Register = (props) => (
  <EnsureAuthShell>
    <RegisterContent {...props} />
  </EnsureAuthShell>
);

export default Register;
