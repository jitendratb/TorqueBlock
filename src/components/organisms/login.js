import React, { useState, useEffect, useRef } from 'react';
import { FaArrowRight, FaArrowLeft, FaMobileScreenButton, FaShieldHalved } from 'react-icons/fa6';
import { IoShieldCheckmarkOutline } from 'react-icons/io5';
import { CgSpinner } from 'react-icons/cg';
import Model from './CustomModel';
import { Input } from '../atoms/input';
import useAuthStore from '@/stores/authStore';
import { useToast } from '@/context/ToastContext';

const OTP_LENGTH = 4;
const emptyOtp = () => Array(OTP_LENGTH).fill('');
const kpError = (res, fallback) => Object.assign(new Error(res?.message || fallback), { kpMessage: res?.message || fallback });

const getKwikpass = () => new Promise((resolve) => {
    const instance = () => (window.__KP_LOGIN_SDK_INSTANCE__?.kpSendOTP ? window.__KP_LOGIN_SDK_INSTANCE__ : null);
    if (instance() || window.__KP_SCRIPT_LOADED__ || !process.env.NEXT_PUBLIC_KWIKPASS_MID) {
        resolve(instance());
        return;
    }
    const onLoaded = () => resolve(instance());
    window.addEventListener('kp-script-loaded', onLoaded, { once: true });
    setTimeout(() => {
        window.removeEventListener('kp-script-loaded', onLoaded);
        resolve(instance());
    }, 10000);
});

const requireKwikpass = async () => {
    const kp = await getKwikpass();
    if (!kp) throw kpError(null, 'Login is unavailable right now. Please refresh the page and try again.');
    return kp;
};

function Login({ isOpen, onClose }) {
    const [step, setStep] = useState('phone');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState(emptyOtp);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(30);
    const [isTimerActive, setIsTimerActive] = useState(false);

    const otpRefs = useRef([]);
    const onCloseRef = useRef(onClose);

    const storeLoginWithKwikpass = useAuthStore((state) => state.loginWithKwikpass);
    const storeClearError = useAuthStore((state) => state.clearError);
    const toast = useToast();

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!isOpen || step !== 'phone') return;
        let active = true;
        getKwikpass().then((kp) => {
            if (active) kp?.handleKpSSOButton?.();
        });
        return () => {
            active = false;
        };
    }, [isOpen, step]);

    useEffect(() => {
        if (!isOpen) return;

        const handleSso = async (event) => {
            const kpToken = event?.detail?.kpToken || event?.data?.detail?.kpToken;
            const { isAuthenticated, loading } = useAuthStore.getState();
            if (!kpToken || isAuthenticated || loading) return;
            setIsLoading(true);
            setError('');
            try {
                await storeLoginWithKwikpass(kpToken);
                setStep('success');
                setTimeout(() => onCloseRef.current?.(), 2000);
            } catch (err) {
                setError(err?.response?.data?.message || 'Login failed. Please try again.');
            } finally {
                setIsLoading(false);
            }
        };

        window.addEventListener('kwikpass-sso', handleSso);
        return () => window.removeEventListener('kwikpass-sso', handleSso);
    }, [isOpen, storeLoginWithKwikpass]);

    useEffect(() => {
        let interval = null;
        if (isTimerActive && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setIsTimerActive(false);
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isTimerActive, timer]);

    useEffect(() => {
        if (!isOpen) {
            setStep('phone');
            setPhoneNumber('');
            setOtp(emptyOtp());
            setError('');
            setIsLoading(false);
            setTimer(30);
            setIsTimerActive(false);
            storeClearError();
        }
    }, [isOpen, storeClearError]);

    const handlePhoneChange = (e) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 10) {
            setPhoneNumber(value);
            setError('');
        }
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!phoneNumber) {
            setError('Please enter your mobile number.');
            return;
        }
        if (phoneNumber.length !== 10) {
            setError('Please enter a valid 10-digit mobile number.');
            return;
        }

        setIsLoading(true);
        setError('');
        storeClearError();

        try {
            const kp = await requireKwikpass();
            const data = await kp.kpSendOTP(phoneNumber);
            if (data?.status !== 200) throw kpError(data, 'Failed to send OTP.');
            setOtp(emptyOtp());
            setStep('otp');
            setTimer(30);
            setIsTimerActive(true);
            toast.success(data?.message || "OTP Sent Successfully");
        } catch (err) {
            setError(err?.kpMessage || 'Failed to send OTP. Please check your connection.');
        } finally {
            setIsLoading(false);
        }
    };

    const fillOtp = (digits, start) => {
        if (digits.length >= OTP_LENGTH) start = 0;
        const newOtp = [...otp];
        digits.slice(0, OTP_LENGTH - start).split('').forEach((d, i) => {
            newOtp[start + i] = d;
        });
        setOtp(newOtp);
        otpRefs.current[Math.min(start + digits.length, OTP_LENGTH - 1)]?.focus();
    };

    const handleOtpChange = (value, index) => {
        const cleanValue = value.replace(/\D/g, '');
        if (cleanValue.length > (otp[index] ? 2 : 1)) {
            fillOtp(cleanValue.slice(-OTP_LENGTH), index);
            return;
        }
        if (!cleanValue) {
            const newOtp = [...otp];
            newOtp[index] = '';
            setOtp(newOtp);
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = cleanValue.slice(-1);
        setOtp(newOtp);

        if (index < OTP_LENGTH - 1) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (e, index) => {
        if (e.key === 'Backspace') {
            if (!otp[index] && index > 0) {
                const newOtp = [...otp];
                newOtp[index - 1] = '';
                setOtp(newOtp);
                otpRefs.current[index - 1]?.focus();
            }
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const digits = e.clipboardData.getData('text').replace(/\D/g, '');
        if (!digits) return;
        fillOtp(digits.slice(0, OTP_LENGTH), Math.max(otpRefs.current.indexOf(e.target), 0));
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        const otpCode = otp.join('');
        if (!otpCode) {
            setError('Please enter the verification code.');
            return;
        }
        if (otpCode.length !== OTP_LENGTH) {
            setError(`Please enter a complete ${OTP_LENGTH}-digit OTP.`);
            return;
        }

        setIsLoading(true);
        setError('');
        storeClearError();

        try {
            const kp = await requireKwikpass();
            const res = await kp.kpVerifyOTP({ phone: phoneNumber, otp: Number(otpCode) });
            const kpToken = res?.body?.data?.kpToken;
            if (res?.status !== 200 || !kpToken) throw kpError(res, 'Invalid or expired OTP. Please try again.');
            await storeLoginWithKwikpass(kpToken);

            setStep('success');
            setTimeout(() => onCloseRef.current?.(), 2000);
        } catch (err) {
            setError(err?.response?.data?.message || err?.kpMessage || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (isTimerActive) return;
        setIsLoading(true);
        setError('');
        storeClearError();

        try {
            const kp = await requireKwikpass();
            const data = await kp.kpSendOTP(phoneNumber);
            if (data?.status !== 200) throw kpError(data, 'Failed to resend OTP.');
            setOtp(emptyOtp());
            setTimer(30);
            setIsTimerActive(true);
            otpRefs.current[0]?.focus();
            toast.success(data?.message || 'OTP Resent Successfully');
        } catch (err) {
            setError(err?.kpMessage || 'Failed to resend OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Model
            isOpen={isOpen}
            onClose={onClose}
            title={step === 'success' ? '' : 'Authentication'}
            subtitle={
                step === 'phone' ? 'Enter your mobile number to receive an OTP' : step === 'otp' ? `Enter the ${OTP_LENGTH}-digit code sent to +91 ${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6)}` : ''
            }
            icon={step === 'phone' ? <FaMobileScreenButton /> : step === 'otp' ? <FaShieldHalved /> : null}
            footer={step === 'success' ? null : (
                <p className="flex items-center justify-center gap-1 text-[10px] font-medium tracking-wide text-zinc-300">
                    <IoShieldCheckmarkOutline className="text-xs text-emerald-400" />
                    Powered by <span className="font-bold text-white">GoKwik</span>
                </p>
            )}
            themeGlow={step === 'success' ? 'green' : 'orange'}
            size="sm"
            closeOnBackdropClick={!isLoading && step !== 'success'}
            showCloseButton={!isLoading && step !== 'success'}
        >
            <div className="w-full  flex flex-col justify-center">
                {step === 'phone' && (
                    <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
                        <Input
                            type="tel"
                            id="phoneNumber"
                            name="phoneNumber"
                            label="Mobile Number"
                            placeholder="Enter 10-digit number"
                            value={phoneNumber}
                            onChange={handlePhoneChange}
                            disabled={isLoading}
                            autoComplete="off"
                            required
                            pattern="[0-9]{10}"
                            variant="glass"
                            size="lg"
                            error={error}
                            leftIcon={
                                <div className="text-sm font-semibold text-white border-r border-white/10 pr-3 flex items-center gap-1.5 pointer-events-none select-none">
                                    <span>+91</span>
                                </div>
                            }
                            autoFocus={isOpen}
                        />

                        <button
                            type="submit"
                            disabled={isLoading || phoneNumber.length !== 10}
                            className="w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-widest text-white cursor-pointer transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(249,115,22,0.2)] disabled:opacity-40 disabled:pointer-events-none"
                            style={{ background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' }}
                        >
                            Get One-Time Password
                            {isLoading ? (
                                <CgSpinner className="animate-spin text-lg" />
                            ) : (
                                <FaArrowRight className="text-xs" />
                            )}
                        </button>
                        {isOpen && (
                            <div id="kwikpass-sso-container" className="empty:hidden" logo="https://pdp.gokwik.co/kwikpass/assets/icons/kwik_pass_logo.svg"></div>
                        )}
                    </form>
                )}

                {step === 'otp' && (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-bold uppercase text-white">
                                    Verification Code
                                </label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep('phone');
                                        setError('');
                                        setOtp(emptyOtp());
                                    }}
                                    disabled={isLoading}
                                    className="text-[10px] font-bold uppercase tracking-wider text-orange-400 hover:text-orange-300 transition flex items-center gap-1 cursor-pointer"
                                >
                                    <FaArrowLeft className="text-[9px]" /> Change Number
                                </button>
                            </div>

                            <div className="flex justify-center gap-3" onPaste={handleOtpPaste}>
                                {otp.map((digit, idx) => (
                                    <Input
                                        key={idx}
                                        type="tel"
                                        inputMode="numeric"
                                        value={digit}
                                        ref={(el) => (otpRefs.current[idx] = el)}
                                        onChange={(e) => handleOtpChange(e.target.value, idx)}
                                        onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                                        disabled={isLoading}
                                        required
                                        pattern="[0-9]{1}"
                                        autoComplete="one-time-code"
                                        variant="glass"
                                        size="sm"
                                        fullWidth={false}
                                        wrapperClassName="w-12 h-12 md:w-14 md:h-14 !p-0 justify-center"
                                        className="text-center text-lg font-bold "
                                        autoFocus={isOpen && idx === 0}
                                    />
                                ))}
                            </div>

                            {error && <p className="text-red-400 text-xs font-semibold mt-1 text-center">{error}</p>}
                        </div>

                        <div className="space-y-2">
                            <button
                                type="submit"
                                disabled={isLoading || otp.join('').length !== OTP_LENGTH}
                                className="w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-widest text-white cursor-pointer transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(249,115,22,0.2)] disabled:opacity-40 disabled:pointer-events-none"
                                style={{ background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' }}
                            >

                                Verify & Proceed

                                {isLoading ? (
                                    <CgSpinner className="animate-spin text-lg" />
                                ) : (
                                    <FaArrowRight className="text-xs" />
                                )}
                            </button>

                            <div className="text-center">
                                <p className="text-[11px] text-white font-medium">
                                    {isTimerActive ? (
                                        <>
                                            Resend code in{' '}
                                            <span className="text-orange-400 font-bold">{timer}s</span>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={handleResendOtp}
                                            disabled={isLoading}
                                            className="text-[11px] font-bold uppercase tracking-wider text-orange-400 hover:text-orange-300 transition cursor-pointer disabled:opacity-50"
                                        >
                                            Resend Code
                                        </button>
                                    )}
                                </p>
                            </div>
                        </div>
                    </form>
                )}

                {step === 'success' && (
                    <div className="flex flex-col items-center justify-center text-center space-y-4 py-6">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 animate-bounce-slow shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                            <IoShieldCheckmarkOutline className="text-3xl" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-white text-base font-black uppercase tracking-wider">Login Successful</h3>
                            <p className="text-zinc-400 text-xs font-medium max-w-[240px]">
                                Welcome back to TorqueBlock. Redirecting you to your account...
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </Model>
    );
}

export default Login;
