'use client';

import { useState, useRef } from 'react';

const PRIMARY_CONCERNS = [
    { id: 'musty_smell', label: 'Musty smell' },
    { id: 'high_humidity', label: 'High humidity' },
    { id: 'soft_floors', label: 'Soft or buckling floors' },
    { id: 'visible_moisture', label: 'Visible moisture' },
    { id: 'mold_concern', label: 'Mold concern' },
    { id: 'selling_home', label: 'Selling home / inspection upcoming' },
];

const INTEREST_LEVELS = ['High', 'Medium', 'Low'];
const BEST_TIMES = ['Morning', 'Afternoon', 'Evening', 'Anytime'];
const GIFT_OPTIONS = ['Gain', 'Tide', 'Arm & Hammer'];

export default function CrewIntakeForm() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);
    const [errors, setErrors] = useState({});
    const formRef = useRef(null);
    const frontPhotoRef = useRef(null);
    const crawlspacePhotoRef = useRef(null);

    const validateForm = (formData) => {
        const newErrors = {};

        if (!formData.get('homeownerName')?.trim()) {
            newErrors.homeownerName = 'Homeowner name is required';
        }
        if (!formData.get('propertyAddress')?.trim()) {
            newErrors.propertyAddress = 'Property address is required';
        }
        if (!formData.get('phone')?.trim()) {
            newErrors.phone = 'Phone number is required';
        }
        if (!formData.get('email')?.trim()) {
            newErrors.email = 'Email address is required';
        }
        if (!formData.get('confirmedHomeowner')) {
            newErrors.confirmedHomeowner = 'Please confirm homeowner status';
        }
        if (!formData.get('confirmedCrawlspace')) {
            newErrors.confirmedCrawlspace = 'Please confirm crawlspace presence';
        }
        if (!formData.get('bestTime')) {
            newErrors.bestTime = 'Please select best time for inspection';
        }
        if (!formData.get('interestLevel')) {
            newErrors.interestLevel = 'Please select interest level';
        }
        if (!formData.get('repName')?.trim()) {
            newErrors.repName = 'Rep name is required';
        }
        if (!formData.get('visitDate')) {
            newErrors.visitDate = 'Date of visit is required';
        }
        if (!formData.get('giftRequested')) {
            newErrors.giftRequested = 'Please select a gift option';
        }

        const frontPhoto = formData.get('frontPhoto');
        if (!frontPhoto || frontPhoto.size === 0) {
            newErrors.frontPhoto = 'Front of home photo is required';
        }

        const crawlspacePhoto = formData.get('crawlspacePhoto');
        if (!crawlspacePhoto || crawlspacePhoto.size === 0) {
            newErrors.crawlspacePhoto = 'Crawlspace access/vents photo is required';
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});
        setSubmitStatus(null);

        const formData = new FormData(e.target);

        const validationErrors = validateForm(formData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            setIsSubmitting(false);
            return;
        }

        const concerns = PRIMARY_CONCERNS
            .filter(concern => formData.get(`concern_${concern.id}`))
            .map(concern => concern.label);
        formData.set('primaryConcerns', JSON.stringify(concerns));

        try {
            const response = await fetch('/api/crew-submission', {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                setSubmitStatus('success');
                formRef.current?.reset();
            } else {
                const errorData = await response.json().catch(() => ({}));
                setSubmitStatus('error');
                console.error('Submission failed:', errorData);
            }
        } catch (error) {
            setSubmitStatus('error');
            console.error('Submission error:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass = "w-full px-4 py-3 text-base border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none bg-white text-gray-900";
    const labelClass = "block text-sm font-semibold text-gray-700 mb-2";
    const errorClass = "text-red-600 text-sm mt-1";

    if (submitStatus === 'success') {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
                    <div className="text-green-600 text-6xl mb-4">✓</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Submission sent.</h2>
                    <p className="text-gray-600 mb-6">Thank you for completing the intake form.</p>
                    <button
                        onClick={() => setSubmitStatus(null)}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                        Submit Another
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-lg mx-auto px-4 py-8">
                <header className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        Moisture Crew – Property Moisture Check
                    </h1>
                    <p className="text-gray-600 text-sm">
                        This is a neighborhood moisture check program. Our representatives
                        are conducting courtesy property assessments in your area. This is
                        not a sales visit.
                    </p>
                </header>

                <form ref={formRef} onSubmit={handleSubmit} className="space-y-6 bg-white rounded-xl shadow-lg p-6">
                    <section>
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">
                            Property Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="homeownerName" className={labelClass}>
                                    Homeowner Name *
                                </label>
                                <input
                                    type="text"
                                    id="homeownerName"
                                    name="homeownerName"
                                    className={inputClass}
                                    autoComplete="name"
                                />
                                {errors.homeownerName && <p className={errorClass}>{errors.homeownerName}</p>}
                            </div>

                            <div>
                                <label htmlFor="propertyAddress" className={labelClass}>
                                    Property Address *
                                </label>
                                <input
                                    type="text"
                                    id="propertyAddress"
                                    name="propertyAddress"
                                    className={inputClass}
                                    autoComplete="street-address"
                                />
                                {errors.propertyAddress && <p className={errorClass}>{errors.propertyAddress}</p>}
                            </div>

                            <div>
                                <label htmlFor="phone" className={labelClass}>
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    className={inputClass}
                                    autoComplete="tel"
                                />
                                {errors.phone && <p className={errorClass}>{errors.phone}</p>}
                            </div>

                            <div>
                                <label htmlFor="email" className={labelClass}>
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className={inputClass}
                                    autoComplete="email"
                                />
                                {errors.email && <p className={errorClass}>{errors.email}</p>}
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">
                            Confirmation
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className={labelClass}>Confirmed Homeowner? *</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 text-gray-700">
                                        <input
                                            type="radio"
                                            name="confirmedHomeowner"
                                            value="yes"
                                            className="w-5 h-5 text-blue-600"
                                        />
                                        <span>Yes</span>
                                    </label>
                                    <label className="flex items-center gap-2 text-gray-700">
                                        <input
                                            type="radio"
                                            name="confirmedHomeowner"
                                            value="no"
                                            className="w-5 h-5 text-blue-600"
                                        />
                                        <span>No</span>
                                    </label>
                                </div>
                                {errors.confirmedHomeowner && <p className={errorClass}>{errors.confirmedHomeowner}</p>}
                            </div>

                            <div>
                                <label className={labelClass}>Confirmed Crawlspace Present? *</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 text-gray-700">
                                        <input
                                            type="radio"
                                            name="confirmedCrawlspace"
                                            value="yes"
                                            className="w-5 h-5 text-blue-600"
                                        />
                                        <span>Yes</span>
                                    </label>
                                    <label className="flex items-center gap-2 text-gray-700">
                                        <input
                                            type="radio"
                                            name="confirmedCrawlspace"
                                            value="no"
                                            className="w-5 h-5 text-blue-600"
                                        />
                                        <span>No</span>
                                    </label>
                                </div>
                                {errors.confirmedCrawlspace && <p className={errorClass}>{errors.confirmedCrawlspace}</p>}
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">
                            Scheduling & Interest
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="bestTime" className={labelClass}>
                                    Best Time for Inspection *
                                </label>
                                <select
                                    id="bestTime"
                                    name="bestTime"
                                    className={inputClass}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Select time...</option>
                                    {BEST_TIMES.map(time => (
                                        <option key={time} value={time}>{time}</option>
                                    ))}
                                </select>
                                {errors.bestTime && <p className={errorClass}>{errors.bestTime}</p>}
                            </div>

                            <div>
                                <label htmlFor="interestLevel" className={labelClass}>
                                    Interest Level *
                                </label>
                                <select
                                    id="interestLevel"
                                    name="interestLevel"
                                    className={inputClass}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Select level...</option>
                                    {INTEREST_LEVELS.map(level => (
                                        <option key={level} value={level}>{level}</option>
                                    ))}
                                </select>
                                {errors.interestLevel && <p className={errorClass}>{errors.interestLevel}</p>}
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">
                            Primary Concerns
                        </h2>
                        <p className="text-sm text-gray-600 mb-3">Select all that apply:</p>

                        <div className="space-y-3">
                            {PRIMARY_CONCERNS.map(concern => (
                                <label key={concern.id} className="flex items-center gap-3 text-gray-700">
                                    <input
                                        type="checkbox"
                                        name={`concern_${concern.id}`}
                                        value="true"
                                        className="w-5 h-5 text-blue-600 rounded"
                                    />
                                    <span>{concern.label}</span>
                                </label>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">
                            Notes
                        </h2>
                        <textarea
                            id="notes"
                            name="notes"
                            rows={4}
                            className={inputClass}
                            placeholder="Additional notes or observations..."
                        />
                    </section>

                    <section>
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">
                            Rep Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="repName" className={labelClass}>
                                    Rep Name *
                                </label>
                                <input
                                    type="text"
                                    id="repName"
                                    name="repName"
                                    className={inputClass}
                                />
                                {errors.repName && <p className={errorClass}>{errors.repName}</p>}
                            </div>

                            <div>
                                <label htmlFor="visitDate" className={labelClass}>
                                    Date of Visit *
                                </label>
                                <input
                                    type="date"
                                    id="visitDate"
                                    name="visitDate"
                                    className={inputClass}
                                    defaultValue={new Date().toISOString().split('T')[0]}
                                />
                                {errors.visitDate && <p className={errorClass}>{errors.visitDate}</p>}
                            </div>

                            <div>
                                <label htmlFor="giftRequested" className={labelClass}>
                                    Gift Requested *
                                </label>
                                <select
                                    id="giftRequested"
                                    name="giftRequested"
                                    className={inputClass}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Select gift...</option>
                                    {GIFT_OPTIONS.map(gift => (
                                        <option key={gift} value={gift}>{gift}</option>
                                    ))}
                                </select>
                                {errors.giftRequested && <p className={errorClass}>{errors.giftRequested}</p>}
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">
                            Photos (Required)
                        </h2>
                        <p className="text-sm text-gray-600 mb-4">
                            Please take photos directly from your phone camera.
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="frontPhoto" className={labelClass}>
                                    Front of Home *
                                </label>
                                <input
                                    type="file"
                                    id="frontPhoto"
                                    name="frontPhoto"
                                    accept="image/*"
                                    capture="environment"
                                    ref={frontPhotoRef}
                                    className="w-full text-gray-700 file:mr-4 file:py-3 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                {errors.frontPhoto && <p className={errorClass}>{errors.frontPhoto}</p>}
                            </div>

                            <div>
                                <label htmlFor="crawlspacePhoto" className={labelClass}>
                                    Crawlspace Access / Vents *
                                </label>
                                <input
                                    type="file"
                                    id="crawlspacePhoto"
                                    name="crawlspacePhoto"
                                    accept="image/*"
                                    capture="environment"
                                    ref={crawlspacePhotoRef}
                                    className="w-full text-gray-700 file:mr-4 file:py-3 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                {errors.crawlspacePhoto && <p className={errorClass}>{errors.crawlspacePhoto}</p>}
                            </div>
                        </div>
                    </section>

                    {submitStatus === 'error' && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
                            There was an error submitting the form. Please try again.
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Intake Form'}
                    </button>
                </form>

                <footer className="text-center mt-8 text-sm text-gray-500">
                    Moisture Crew - Neighborhood Moisture Check Program
                </footer>
            </div>
        </div>
    );
}
