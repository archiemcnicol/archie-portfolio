import { PHOTOGRAPHY_IMPORTS } from "@/lib/photography-import-data";
import type { PhotographySeriesSlug } from "@/lib/photography-final-taxonomy";

export type PhotographyDisplayPreference = {
  coverId: string;
  hoverId?: string;
  coverPosition?: string;
  hoverPosition?: string;
};

// Stable archive IDs preserve curated photographs when a project grows or is reordered.
// These are deliberately presentation-only: taxonomy stays separate from cover curation.
const CURATED_DISPLAY: Partial<Record<PhotographySeriesSlug, PhotographyDisplayPreference>> = {
  "south-florida-2026-06-20": { coverId: "1v9YNM2XgiQYlCfes23uYCWZ546_RhEFl", hoverId: "1iWALyhGcc9kTYzVj4DPUWwnhQwIvwapU" },
  "new-england-2026-06-15": { coverId: "1fLYoVGasJLmqujPlQuM_pyEIBKYsy48a", hoverId: "1pgQMZPemsYFK91fBTZ6KDK4_069Gl-Zh", coverPosition: "50% 42%", hoverPosition: "50% 44%" },
  "new-york-2026-06-10": { coverId: "1jMKQ_PpbgFKy8wQ6Nx5LTjuR8NqwipVI", hoverId: "1RJCceWed-mQJdKov38SleYmafZDUoygq" },
  "buckinghamshire-2026-04-29": { coverId: "12CoLLY0EzG5meNPL88XUV8cCUk7WD82S", hoverId: "1ZIyG800JyxP6NvCINK_qXUpExjCVzfVj" },
  "landscape-2026-04-18": { coverId: "1UgaM1S_jQ5JTLCURLJ6PYsjK7M1yqGAk", hoverId: "1CsGLtzMytXXjF2p1RhdXVEfRMhAr2yzy" },
  "aerial-2026-03-04": { coverId: "1btwCsA2VNNfF7Jio8YblcD8ME0DnFsMV", hoverId: "1GCpl9I7icwrBJm9xUbFOj3EaQZ4Ezf-F" },
  "london-2026-02-25": { coverId: "1DA2kXqRSFJj5-5_XcSRZAqeiImB3lWre", hoverId: "1g8tDZH-_r2KtRiMowTmgTMYoA41iGbD5" },
  "buckinghamshire-2026-02-07": { coverId: "1uVKAiJOkNC-PEG9yatkTgrtE_ngIpDBw", hoverId: "13vrSZ5nebBRArTnzcRkKDnJ5SutGWtKs" },
  "thailand-2025-12-25": { coverId: "1A7b7DoZkEx3eScuAR1IDIcpRodvJl4mv", hoverId: "1Ut3K_751y7fuMBJ68nwJ-KmzoSRDi2X9" },
  "athens-2025-11-14": { coverId: "1dZJE3g_vUAGcvT-7CB4DuWV-MfvbHE55", hoverId: "1IYoe3rKs2BZCO2TkKGZ-1mYnvrbIWlJo" },
  "transformation-series": { coverId: "1C7uac4PXpWOESfFG7cqYhRcu8n8wXMlT", hoverId: "1SeQjVZZjP2RBCBRLQA59jvrj2fc3e_wV" },
  "sicily-2025-08-28": { coverId: "1CLNkTDJhvrkD-L1ZgdXYQlxPw8DKEdiS", hoverId: "1XxJlFluopAC9ldRXalU_AKnELlxYX_zj" },
  "mediterranean-2025-07-15": { coverId: "1Z5x3xD9z8WbeUspYrQwArflPjOBaOe2z", hoverId: "1T3WALEdcFc3lAomuGrq7Ga2ifBT7A02K", coverPosition: "50% 38%" },
  "coast-2025-07-01": { coverId: "1nk0AH5SfNaQ3tPFQCh8AVEIUEf7nnf5L", hoverId: "1jK2uUO28bRsr-ubOBtT2-f0LiuxkHoWF" },
  "austria-2025-05-30": { coverId: "1S5iNm64PNIGr5_cZB5So-eDTLRwPqSz7", hoverId: "1qjC5U1IPBGfDyXPz0Z3dOQyANeZtR3Fj", hoverPosition: "50% 22%" },
  // The requested cover was image 29 before image 20 was moved to Glasgow.
  // It is therefore image 28 in the corrected London Architecture gallery.
  // Framing is biased lower to reduce the blue sky above the subject.
  "architecture-2025-02-22": { coverId: "1kbx2EwWpI_Pzljs_-1S1AmRtYlydwGwN", hoverId: "1HXP1dSpgPcAUhhe9RE36JX2UUtEPSJvF", coverPosition: "50% 58%" },
  "paris-2025-04-11": { coverId: "1ffCXanMvDgaIvv9BPrjPPlcOx68jMb_3", hoverId: "1QYMR36BX0X19qMyL91VcJchCMlMAoUhG" },
  "glasgow-2025-03-23": { coverId: "1h0N8Oi4uoW0PdIbiV8aQPfTzrAZHXzME", hoverId: "18P1Q_eRb6Ur1ALXCK3en8y8U69EokYka" },
  "tyrol-2025-02-16": { coverId: "1II9WqXfV-3L9C4eOD2Qheg5qpb1V7Wla", hoverId: "1vLwCDDJP41weG7yUrBn0sFsbckmU3M78" },
  "still-life-2025-01-06": { coverId: "1KbNLtotWQfuf0gja27iQCtewnr5Ei6oQ", hoverId: "1LulFIXmT-nP6ph9dBQY1t_pWP7FLjXK5" },
  "aerial-2024-09-19": { coverId: "1KbaJm36IAigDCqf9necpF9wPbTrAUO69", hoverId: "1p1k6dD0SIwCC0A69lZRXUH8j7Xi1mby6" },
  "london-2024-08-04": { coverId: "1qs12RSXps15E7_uIv0HeELHLmyi9jX-P", hoverId: "1Mz6Na0cnuxIjljmApw_Tz6y0cEihiDl6" },
  "summer-2024-07-29": { coverId: "1As-YU0qZx4QTTueYwHQL--LWuBMJ3mU0", hoverId: "1-OXOeAKK2JmdNWdmqABS_jNI5jwM0t0P" },
  "heidelberg-2024-06-24": { coverId: "18j0oSQh1uOG5SybAwDD7T7iLw5urggnz", hoverId: "1K8QQkauODpXwPQVlOROGL_CPO4Fhp7GG" },
  "strasbourg-2024-06-21": { coverId: "13NZoD4bS5Mg-VS3FquMyLQvmJE9Q_pFf", hoverId: "12EEI9q9xokrZXLzTOBMIBuSijdgVg1Y7" },
  "cologne-2024-06-19": { coverId: "10z3Pj9bpQ1VlPx-5AAqXJjfRVnNQrnNL", hoverId: "1_5VHiLv41h3t-k_rlQKhlHFi8hK6Kb7Y" },
  // Aprica cover is deliberately framed lower to cut excess blue sky.
  "aprica-italy": { coverId: "1Bhuj8KZ4R4aWspQEUloSM-FV31BLQtD1", hoverId: "1YRqZ0ULNXENwhQRjwBavregvgpYFD0oh", coverPosition: "50% 58%" },
  "thailand-2023-12": { coverId: "1iaOUarxwJwsO_yorstLjBluNdMf5vAhY", hoverId: "11Hglbz_dBMqqeE4WUdL5MwCy2NPAGdl5" },
  "mexico-2023-08-28": { coverId: "1_cpmLbrGssXbj4YCTZBswzu-FRQYd9di", hoverId: "1qvUmEtJOryWhbmd8IqE10KJ903j8JA5C" },
  "rome-2023-08-19": { coverId: "1yN5gUkvg3SxSfnOTSzSFQSrbzO4qDzWb", hoverId: "15EjQ3Zmrj6uswrXg-orzOqcYQdDl5OOo" },
  "pisa-2023-08-18": { coverId: "1rLbfWEQS2nZX1lZYmmnwyh4254vRgPJS", hoverId: "1DhZWN-XsofeHsWe-JWTLpg_CYS7ptw7F" },
  "ajaccio-2023-08-17": { coverId: "140uX41MxDImFqsYbK4I1XUDHYCGi7rBP", hoverId: "1FMB8fBSgWIL3gACRz5HfbTRqaWM7aS9r" },
  "portofino-2023-08-16": { coverId: "1Y5z6K8I4sEdCpJodbtEvw8s55CElI7Ug", hoverId: "1N66nQ2SRHuvkZF-oJ09aC6TZ9n1Vah2z" },
  "valencia-2023-08-13": { coverId: "1TbT9H4InQUp6ZZBQ6ntI3ZTm8HOI8eCw", hoverId: "1zwy7UU0nJv3zfMUH3X8eKRF19RYpDob1" },
  "barcelona-aerial": { coverId: "13JHNrloSiiIPF3fg4r4pm-5ClDH5q1v4", hoverId: "1dXAIeIjEI2TqlxNM0TkomX3WrX4fqODs" },
  "london-2023-06-25": { coverId: "159dPGyJgWKSv7_wWvpTC6Xlagm7YFUui", hoverId: "159dPGyJgWKSv7_wWvpTC6Xlagm7YFUui" },
  "costa-brava-2023-04-20": { coverId: "1c06BeLWVbVXZyiyZcs6E3yNPNmoVieCT", hoverId: "1q4KEozvNad15LD_cpMM8GZP5uSkEBabU" },
  "iceland-2023-03-11": { coverId: "1bI8xLP7VmwpqErUMdgRFhSKzjFzIgN9F", hoverId: "1ocjt7Ntzu1PcQ_H3ItyUQRMoLhUg8Sv8" },
  "thailand-2022-12": { coverId: "1P8nTS9F3ruPVrKOo-2QKzmIOQKNV_3Hp", hoverId: "1sR-ygghcwk_xcJjOKvG4vMcziW-uIQYY" },
  "edinburgh-2022-08-19": { coverId: "1_MFBjJ7CpHInlJi6ybWYuOtd6oAXY0XL", hoverId: "1BiXZsxpug0gUBySpUCtqkjtmVhH4OAZR" },
  "flamborough-2022-08-19": { coverId: "1wCawwinX-Qkrxcn6eIGLh4jyuHJIW1Ap", hoverId: "1vTVT_XwLu4uriWjBVsfQIDpVtgY-0ON3" },
  "glenfinnan-2022-08-13": { coverId: "1W4D_oQFOmkoH1vQ38qKV-Idgyjcwumqg", hoverId: "1oq37ARkdCLOkJVEysxMw9EVDnMfkJJwp" },
  "loch-ness-2022-08": { coverId: "1yWQzrYsXHtmWTNhaYU_BoJrxrPgl7CTm", hoverId: "1ZbGNeeEjz_DjtzOc1Zmni9aAYBIUrym3" },
  "highlands-2022-08": { coverId: "1iwQLkBDJuT4jiRBlEjReY0ofeqCWMp5V", hoverId: "1ipaGqOUOpOR2vJkbS_PaKgCHr-rFVSYo" },
  "lake-district-2022-08-09": { coverId: "1v98VaABjcsY6ckuZZ_oJDdIOfJ9F8NmH", hoverId: "1z_UuguzziasSHeeniGFnNhk-PTJ0_UdH" },
  "buckinghamshire-2022-07-07": { coverId: "1kxBqcDuZHwmBpzu-2mN3YIOPoYOF3C93", hoverId: "1mDKIrxEHK7PzAbxNPRVz3gVmea2T-lxV" },
  "dublin-2022-06-11": { coverId: "1xngJbQCAbfhKQhKu1Qmk8dZB2HB0mLvA", hoverId: "1IQfyu1n4Pb8wmevPQnzR9iU74QrSN4US" },
  "thailand-2021-12": { coverId: "1sx3TwUsMcp3DTxhkeR1tq9_8bW0MC2S6", hoverId: "1_iKfJFpHW1cVnxmwK2jRJjcvmYa7fJAx" },
  "buckinghamshire-2021": { coverId: "1R2UC69kVkCLNxZCI1todgKpRWy93DDBY", hoverId: "1yX_fc8g7V1U8IpkeKsRL2vWF4rux89da" },
  "loch-lomond-2021-09-04": { coverId: "1wZ2126bqqSo6ARbN_RuvAjvLhQgq8Qgf", hoverId: "1uhy5l72eYYJQOaUjycRNLk8WNIo7NbSF" },
  "amsterdam-2026-07-05": { coverId: "1HbIuIkSBk51oep9EVjAst-lNYJA0cfJ2", hoverId: "1HbIuIkSBk51oep9EVjAst-lNYJA0cfJ2" },
};


/** Explicit curation fails visibly if an asset leaves its project; no silent replacement. */
export function selectPhotographyDisplay<T extends { id: string }>(
  photos: T[],
  preference?: PhotographyDisplayPreference,
  configuredCoverId?: string,
): { cover: T | null; hover: T | null } {
  function selected(id: string | undefined, role: string) {
    if (!id) return undefined;
    const photo = photos.find((photo) => photo.id === id);
    if (!photo) throw new Error(`Photography ${role} photograph ${id} is missing from its project.`);
    return photo;
  }
  const cover = selected(preference?.coverId, "cover")
    ?? photos.find((photo) => photo.id === configuredCoverId)
    ?? photos[0] ?? null;
  const requestedHover = selected(preference?.hoverId, "hover");
  const hover = photos.length <= 1 ? cover
    : requestedHover ?? photos.find((photo) => photo.id !== cover?.id) ?? cover;
  return { cover, hover };
}


// Only a separately reviewed import can override an existing curated selection.
export const PHOTOGRAPHY_DISPLAY: Partial<Record<PhotographySeriesSlug, PhotographyDisplayPreference>> = {
  ...CURATED_DISPLAY,
  ...PHOTOGRAPHY_IMPORTS.selections,
};
