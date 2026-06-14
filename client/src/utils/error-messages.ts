// Error message helper for user-friendly error descriptions
export function getDetailedErrorMessage(error: Error | any, operation: string): string {
  const errorMsg = (error?.message || error?.toString() || "").toString();
  
  console.log("Error received:", { error, errorMsg, operation }); // Debug log
  
  // If the error message already contains detailed field errors (from server), return it directly
  if (errorMsg.includes("خطأ في البيانات") || errorMsg.includes("•")) {
    return errorMsg;
  }
  
  // Parse specific error types
  if (errorMsg.includes("not found") || errorMsg.includes("موجود")) {
    return `${operation}: المورد المطلوب غير موجود`;
  }
  if (errorMsg.includes("validation") || errorMsg.includes("invalid")) {
    return `${operation}: خطأ في التحقق من صحة البيانات المدخلة`;
  }
  if (errorMsg.includes("duplicate") || errorMsg.includes("unique") || errorMsg.includes("UNIQUE")) {
    return `${operation}: هذا العنصر موجود بالفعل في النظام`;
  }
  if (errorMsg.includes("unauthorized") || errorMsg.includes("forbidden")) {
    return `${operation}: ليس لديك صلاحية لإجراء هذه العملية`;
  }
  if (errorMsg.includes("connection") || errorMsg.includes("network") || errorMsg.includes("ECONNREFUSED")) {
    return `${operation}: خطأ في الاتصال بالخادم. تأكد من الاتصال بالإنترنت`;
  }
  if (errorMsg.includes("timeout")) {
    return `${operation}: انتهت مهلة الانتظار. حاول مرة أخرى`;
  }
  if (errorMsg.includes("empty") || errorMsg.includes("required")) {
    return `${operation}: يرجى ملء جميع الحقول المطلوبة`;
  }
  
  // Return the original error if it has useful information, otherwise generic message
  if (errorMsg && errorMsg.length > 3) {
    return errorMsg;
  }
  
  return `${operation}: خطأ غير متوقع، يرجى المحاولة مرة أخرى`;
}

// Field validation helper
export function validateRequiredFields(
  data: Record<string, any>, 
  requiredFields: Array<{ key: string; label: string }>
): { isValid: boolean; message?: string; missingFields?: string[] } {
  const missingFields: string[] = [];
  
  requiredFields.forEach(({ key, label }) => {
    if (!data[key] || (typeof data[key] === 'string' && data[key].trim() === '')) {
      missingFields.push(label);
    }
  });
  
  if (missingFields.length > 0) {
    return {
      isValid: false,
      missingFields,
      message: `الحقول المطلوبة التالية لم تُملأ:\n• ${missingFields.join("\n• ")}`,
    };
  }
  
  return { isValid: true };
}

// Number validation helper
export function validateNumber(value: string, fieldName: string, minValue?: number, maxValue?: number): string | null {
  if (!value) return `${fieldName} مطلوب`;
  
  const num = parseFloat(value);
  if (isNaN(num)) {
    return `${fieldName} يجب أن يكون رقماً صحيحاً`;
  }
  
  if (minValue !== undefined && num < minValue) {
    return `${fieldName} يجب أن يكون أكبر من أو يساوي ${minValue}`;
  }
  
  if (maxValue !== undefined && num > maxValue) {
    return `${fieldName} يجب أن يكون أقل من أو يساوي ${maxValue}`;
  }
  
  return null;
}

// Date validation helper
export function validateDate(dateString: string, fieldName: string, futureOnly: boolean = false): string | null {
  if (!dateString) return `${fieldName} مطلوب`;
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return `${fieldName}: صيغة التاريخ غير صحيحة`;
  }
  
  if (futureOnly && date < new Date()) {
    return `${fieldName} يجب أن يكون في المستقبل`;
  }
  
  return null;
}
