-- 按修正后的历史矩阵更新 Q4：每位受访者恰好选择一项。
-- 不改动 Q1–Q3。quality_flags 由触发器按新答案重算。

UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R001' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R002' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R003' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R004' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R005' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R006' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R007' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'C', q4_option_a = FALSE, q4_option_b = FALSE, q4_option_c = TRUE, q4_option_d = FALSE WHERE respondent_id = 'R008' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R009' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R010' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R011' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R012' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R013' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R014' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'C', q4_option_a = FALSE, q4_option_b = FALSE, q4_option_c = TRUE, q4_option_d = FALSE WHERE respondent_id = 'R015' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R016' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R017' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R018' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'A', q4_option_a = TRUE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R019' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R020' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R021' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'D', q4_option_a = FALSE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = TRUE WHERE respondent_id = 'R022' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R023' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R024' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'D', q4_option_a = FALSE, q4_option_b = FALSE, q4_option_c = FALSE, q4_option_d = TRUE WHERE respondent_id = 'R025' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R026' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'C', q4_option_a = FALSE, q4_option_b = FALSE, q4_option_c = TRUE, q4_option_d = FALSE WHERE respondent_id = 'R027' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R028' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R029' AND source = 'historical';
UPDATE public.survey_responses SET q4_choice = 'B', q4_option_a = FALSE, q4_option_b = TRUE, q4_option_c = FALSE, q4_option_d = FALSE WHERE respondent_id = 'R030' AND source = 'historical';
