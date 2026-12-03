import {AvailableOcrLanguages} from '../lang'

export type Point = [number, number]

export type Polygon = [Point, Point, Point, Point]

export type BoundingBox = [number, number, number, number]

export interface OCRModelSettings {
	use_doc_preprocessor: boolean
	use_textline_orientation: boolean
}

export interface OCRDocPreprocessorResult {
	input_path: string | null
	page_index: number | null
	model_settings: Record<string, unknown>
	angle: number
}

export interface OCRTextDetectionParams {
	limit_side_len: number
	limit_type: string
	thresh: number
	max_side_limit: number
	box_thresh: number
	[key: string]: number | string | boolean
}

export interface OCRResult {
	doc_preprocessor_res: OCRDocPreprocessorResult
	dt_polys: Polygon[]
	input_path: string | null
	model_settings: OCRModelSettings
	page_index: number | null
	rec_boxes: BoundingBox[]
	rec_polys: Polygon[]
	rec_scores: number[]
	rec_texts: string[]
	return_word_box: boolean
	text_det_params: OCRTextDetectionParams
	text_rec_score_thresh: number
	text_type: string
	textline_orientation_angles: number[]
}

export interface OCRResponse {
	res: OCRResult
}

export class PaddleOCRClient {
	constructor(private readonly baseUrl = 'http://localhost:8002') {}

	async predict(
		image: Blob,
		options: {language: AvailableOcrLanguages} = {language: 'japan'},
	): Promise<OCRResponse[]> {
		const formData = new FormData()
		formData.append('file', image)
		formData.append('language', options.language)

		const response = await fetch(`${this.baseUrl}/predict`, {
			method: 'POST',
			body: formData,
		})

		if (!response.ok) {
			const error = await response.json().catch(() => null)
			const message =
				error?.detail ?? `${response.status} ${response.statusText}`

			throw new Error(`PaddleOCR request failed: ${message}`)
		}

		return response.json()
	}

	async health(): Promise<boolean> {
		try {
			const response = await fetch(`${this.baseUrl}/health`)
			return response.ok
		} catch {
			return false
		}
	}
}

export const ocrClient = new PaddleOCRClient()
