export type SellerApplicationStatus =
  | "pending"
  | "approved"
  | "rejected";

export type SellerApplication = {
  _id?: string;
  id?: string;
  fullName: string;
  phone: string;
  address: string;
  reason: string;
  status: SellerApplicationStatus;
  updatedAt: string;
};

export type SellerApplicationInput = {
  fullName: string;
  phone: string;
  address: string;
  reason: string;
};

type ApplicationListResponse = {
  items: SellerApplication[];
};

async function getErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as {
      message?: string;
      error?: string;
    };

    return data.message ?? data.error ?? "Something went wrong.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

export async function getMySellerApplications() {
  const response = await fetch("/api/seller-applications/mine", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const data =
    (await response.json()) as ApplicationListResponse;

  return data.items ?? [];
}

export async function submitSellerApplication(
  input: SellerApplicationInput,
) {
  const response = await fetch("/api/seller-applications", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<{ id: string }>;
}
