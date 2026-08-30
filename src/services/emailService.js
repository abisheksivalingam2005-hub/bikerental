import emailjs from "@emailjs/browser";

/**
 * Sends a booking confirmation email using EmailJS.
 * Handles missing environment credentials and transmission failures gracefully
 * without blocking local storage persistence.
 * 
 * @param {Object} bookingData - Complete booking object
 * @returns {Promise<{success: boolean, message: string}>}
 */
export async function sendBookingEmail(bookingData) {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const configuredTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  // List of candidate template IDs to try (configured or fallback template IDs)
  const candidateTemplateIds = [
    configuredTemplateId,
    "template_ypaiydh",
    "template_default",
    "template_booking"
  ].filter(Boolean);

  // Check if user has configured valid EmailJS keys
  if (
    !serviceId ||
    !publicKey ||
    serviceId === "your_service_id" ||
    publicKey === "your_public_key"
  ) {
    console.info(
      "EmailJS credentials not configured or using placeholders. Booking saved to localStorage."
    );
    return {
      success: false,
      message: "Booking confirmed and saved to My Bookings."
    };
  }

  const templateParams = {
    booking_id: bookingData.bookingId,
    customer_name: bookingData.customerName,
    customer_email: bookingData.email,
    phone: bookingData.phone,
    bike_name: bookingData.bikeName,
    pickup_location: bookingData.pickupLocation,
    pickup_date: bookingData.pickupDate,
    return_date: bookingData.returnDate,
    rental_days: bookingData.rentalDays,
    price_per_day: bookingData.pricePerDay,
    total_amount: bookingData.totalAmount,
    status: bookingData.status || "Confirmed"
  };

  // Try candidate templates
  for (const templateId of candidateTemplateIds) {
    try {
      const response = await emailjs.send(serviceId, templateId, templateParams, publicKey);
      console.log("EmailJS response:", response.status, response.text);
      return {
        success: true,
        message: "Booking confirmed and confirmation email sent successfully."
      };
    } catch (error) {
      console.warn(`EmailJS sending failed with template "${templateId}":`, error?.text || error?.message || error);
      // If template not found, continue to next candidate if available
      if (error?.text?.includes("template ID not found") || error?.status === 400) {
        continue;
      }
      // For other specific errors, return user-friendly status
      return {
        success: false,
        message: `Booking confirmed! Note: Email notification failed (${error.text || error.message || "Template error"}).`
      };
    }
  }

  return {
    success: false,
    message: "Booking confirmed! Email template ID not found on your EmailJS service."
  };
}
