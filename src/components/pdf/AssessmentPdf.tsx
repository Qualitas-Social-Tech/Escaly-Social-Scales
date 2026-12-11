import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import type { ScaleDimension, ScaleQuestion, UserProfile } from '../../lib/supabase';
import type { DimensionScores } from '../../lib/types';
import type { ExportPdfOptions } from './ExportPdfModal';
import escaly_logo_horizontal from '../../assets/escaly_logo_horizontal.png';

// Register fonts if needed
// Font.register({ family: 'Roboto', src: ... });

// Styles for PDF
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderBottom: '0.5pt solid #e2e8f0',
    paddingBottom: 6,
  },
  logo: {
    width: 100,
    height: 30,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#3b82f6',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 10,
    color: '#1e40af',
    paddingBottom: 3,
    borderBottom: '0.5pt solid #e2e8f0',
  },
  sectionWrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  section: {
    marginBottom: 15,
    breakInside: 'avoid',
  },
  table: {
    display: 'flex',
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 3,
    marginTop: 5,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    minHeight: 24,
  },
  tableHeader: {
    backgroundColor: '#f1f5f9',
    fontWeight: 'bold',
    padding: 5,
    fontSize: 9,
    color: '#334155',
    borderRightWidth: 1,
    borderRightColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  tableCell: {
    padding: 5,
    fontSize: 8,
    color: '#475569', 
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
    justifyContent: 'center',
  },
  selectedCell: {
    backgroundColor: '#dbeafe',
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 8,
    color: '#94a3b8',
    borderTopWidth: 0.5,
    borderTopColor: '#e2e8f0',
    paddingTop: 5,
  },
  text: {
    fontSize: 10,
    marginBottom: 8,
    lineHeight: 1.5,
    color: '#475569',
  },
  graphImage: {
    width: '100%',
    height: 'auto',
    maxHeight: 500, 
    alignSelf: 'center',
    marginVertical: 10,
    objectFit: 'contain',
  },
  profileDetail: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f1f5f9',
  },
  profileLabel: {
    width: 120,
    fontSize: 10,
    fontWeight: 'bold',
    color: '#475569',
  },
  profileValue: {
    flex: 1,
    fontSize: 10,
    color: '#334155',
  },
  answerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  checkBox: {
    width: 10,
    height: 10,
    borderWidth: 1,
    borderColor: '#94a3b8',
    marginRight: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedBox: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  questionNumber: {
    fontWeight: 'bold',
    marginRight: 4,
  },
  dimensionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 0,
    textAlign: 'center',
  },
});

interface AssessmentPdfProps {
  beneficiary: {
    name: string;
    birthdate?: string | null;
    address?: string | null;
    city?: string | null;
    postal_code?: string | null;
    phone?: string | null;
    email?: string | null;
    gender?: string | null;
    collective?: string | null;
    service?: string | null;
    language_spoken_at_home?: string | null;
    notes?: string | null;
    custom_language?: string | null;
  } | null;
  userEmail: string;
  informantProfile?: UserProfile | null;
  dimensions: ScaleDimension[];
  questions: (ScaleQuestion & { dimension_code?: string })[];
  answers: Record<number, number>;
  dimensionScores: DimensionScores;
  baremType: string;
  spiderGraphImageUrl: string;
  options: ExportPdfOptions;
  translations: Record<string, string>;
}

export function AssessmentPdf({
  beneficiary,
  informantProfile,
  dimensions,
  questions,
  answers,
  dimensionScores,
  baremType,
  spiderGraphImageUrl,
  options,
  translations,
}: AssessmentPdfProps) {
  // Map baremType values to translation key suffixes
  const baremTypeKeyMap: Record<string, string> = {
    general: 'general',
    gent_gran: 'elderly',
    discapacitat_intellectual: 'intellectual',
    altres_collectius: 'others',
  };

  const t = (key: string): string => {
    return translations[key] || key;
  };

  // Create a map of dimension codes by ID
  const dimensionCodesById: Record<string, string> = {};
  dimensions.forEach(d => {
    dimensionCodesById[String(d.id)] = d.code;
  });

  // Create a lookup Set of dimension IDs for faster membership testing
  const dimensionIdSet = new Set(dimensions.map(d => String(d.id)));

  // Group questions by dimension
  const questionsByDimension: Record<string, ScaleQuestion[]> = {};
  
  // Initialize with empty arrays for each dimension
  dimensions.forEach(dimension => {
    questionsByDimension[String(dimension.id)] = [];
  });
  
  // Add questions to their respective dimensions
  questions.forEach(question => {
    const dimensionId = String(question.dimension_id);
    
    if (dimensionIdSet.has(dimensionId)) {
      questionsByDimension[dimensionId].push(question);
    }
  });
  
  // Get questions for a specific dimension
  const getQuestionsForDimension = (dimensionId: string): ScaleQuestion[] => {
    return (questionsByDimension[dimensionId] || []).sort((a, b) => a.question_number - b.question_number);
  };

  // Current date formatted
  const currentDate = new Date().toLocaleDateString(
    options.language === 'en' ? 'en-US' : 
    options.language === 'es' ? 'es-ES' : 'ca-ES'
  );

  // Header component for each page
  const Header = () => (
    <View style={styles.header}>
      <Image src={escaly_logo_horizontal} style={styles.logo} />
      <Text>{currentDate}</Text>
    </View>
  );

  // Footer component for each page
  const Footer = () => (
    <View style={styles.footer}>
      <Text>Escaly - {t('pdf.generated_on')} {currentDate}</Text>
    </View>
  );

  // Generate pages for the document
  const pages = [];

  // First page - Profile
  if ((options.includeProfile && beneficiary) || (options.includeInformant !== false && informantProfile)) {
    pages.push(
      <Page key="profile" size="A4" style={styles.page}>
        <Header />
        <Text style={styles.title}>{t('pdf.assessment_report')}</Text>
        <View style={styles.sectionWrapper}>
          {/* Beneficiary section */}
          {options.includeProfile && beneficiary && (
            <View style={styles.section}>
              <Text style={styles.subtitle}>{t('pdf.beneficiary_information')}</Text>
              {/* Alias / ID */}
              <View style={styles.profileDetail}>
                <Text style={styles.profileLabel}>{t('pdf.beneficiary_name')}:</Text>
                <Text style={styles.profileValue}>{beneficiary.name}</Text>
              </View>
              {/* Birth date */}
              {beneficiary.birthdate && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.beneficiary_birthdate')}:</Text>
                  <Text style={styles.profileValue}>{new Date(beneficiary.birthdate).toLocaleDateString(
                    options.language === 'en' ? 'en-US' : 
                    options.language === 'es' ? 'es-ES' : 'ca-ES'
                  )}</Text>
                </View>
              )}
              {/* Gender */}
              {beneficiary.gender && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.beneficiary_gender')}:</Text>
                  <Text style={styles.profileValue}>{
                    beneficiary.gender === 'male' ? t('beneficiaries.form.gender.man') :
                    beneficiary.gender === 'female' ? t('beneficiaries.form.gender.woman') :
                    beneficiary.gender === 'other' ? t('beneficiaries.form.gender.other') :
                    beneficiary.gender === 'not_specified' ? t('beneficiaries.form.gender.not_specified') :
                    beneficiary.gender
                  }</Text>
                </View>
              )}
              {/* City/Town */}
              {(beneficiary.city || beneficiary.postal_code) && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.beneficiary_city')}:</Text>
                  <Text style={styles.profileValue}>
                    {beneficiary.city || ''} 
                    {beneficiary.postal_code && beneficiary.city ? `, ${beneficiary.postal_code}` : beneficiary.postal_code || ''}
                  </Text>
                </View>
              )}
              {/* Collective */}
              {typeof beneficiary.collective !== 'undefined' && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.beneficiary_collective')}:</Text>
                  <Text style={styles.profileValue}>{
                    beneficiary.collective === 'general' ? t('assessment.results.barem.general') :
                    beneficiary.collective === 'gent_gran' ? t('assessment.results.barem.elderly') :
                    beneficiary.collective === 'discapacitat_intellectual' ? t('assessment.results.barem.intellectual') :
                    beneficiary.collective === 'altres_collectius' ? t('assessment.results.barem.others') :
                    beneficiary.collective === 'not_specified' ? t('beneficiaries.form.collective_not_specified') :
                    beneficiary.collective || t('beneficiaries.form.collective_not_specified')
                  }</Text>
                </View>
              )}
              {/* Service */}
              {typeof beneficiary.service !== 'undefined' && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.beneficiary_service')}:</Text>
                  <Text style={styles.profileValue}>{
                    beneficiary.service === 'residential_service' ? t('beneficiaries.form.service.residential_service') :
                    beneficiary.service === 'day_centre' ? t('beneficiaries.form.service.day_centre') :
                    beneficiary.service === 'home_care' ? t('beneficiaries.form.service.home_care') :
                    beneficiary.service === 'supported_employment' ? t('beneficiaries.form.service.supported_employment') :
                    beneficiary.service === 'occupational_centre' ? t('beneficiaries.form.service.occupational_centre') :
                    beneficiary.service === 'supported_living' ? t('beneficiaries.form.service.supported_living') :
                    beneficiary.service === 'independent_living' ? t('beneficiaries.form.service.independent_living') :
                    beneficiary.service === 'csma' ? t('beneficiaries.form.service.csma') :
                    beneficiary.service === 'cas' ? t('beneficiaries.form.service.cas') :
                    beneficiary.service === 'day_hospital' ? t('beneficiaries.form.service.day_hospital') :
                    beneficiary.service === 'act' ? t('beneficiaries.form.service.act') :
                    beneficiary.service === 'esme' ? t('beneficiaries.form.service.esme') :
                    beneficiary.service === 'crps' ? t('beneficiaries.form.service.crps') :
                    beneficiary.service === 'social_club' ? t('beneficiaries.form.service.social_club') :
                    beneficiary.service === 'pre_labor_service' ? t('beneficiaries.form.service.pre_labor_service') :
                    beneficiary.service === 'insertion_service' ? t('beneficiaries.form.service.insertion_service') :
                    beneficiary.service === 'supervised_home' ? t('beneficiaries.form.service.supervised_home') :
                    beneficiary.service === 'mental_health_residence' ? t('beneficiaries.form.service.mental_health_residence') :
                    beneficiary.service === 'independent_life_program' ? t('beneficiaries.form.service.independent_life_program') :
                    beneficiary.service === 'not_specified' || !beneficiary.service ? t('beneficiaries.form.service_not_specified') :
                    beneficiary.service
                  }</Text>
                </View>
              )}
              {/* Language spoken at home */}
              {typeof beneficiary.language_spoken_at_home !== 'undefined' && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.beneficiary_language_home')}:</Text>
                  <Text style={styles.profileValue}>{
                    beneficiary.language_spoken_at_home === 'catala' ? t('beneficiaries.form.language_catala') :
                    beneficiary.language_spoken_at_home === 'castellano' ? t('beneficiaries.form.language_castellano') :
                    beneficiary.language_spoken_at_home === 'english' ? t('beneficiaries.form.language_english') :
                    beneficiary.language_spoken_at_home === 'italian' ? t('beneficiaries.form.language_italian') :
                    beneficiary.language_spoken_at_home === 'japanese' ? t('beneficiaries.form.language_japanese') :
                    beneficiary.language_spoken_at_home === 'portuguese' ? t('beneficiaries.form.language_portuguese') :
                    beneficiary.language_spoken_at_home === 'other'
                      ? (beneficiary.custom_language || t('beneficiaries.form.language_other'))
                      : beneficiary.language_spoken_at_home === 'not_specified' || !beneficiary.language_spoken_at_home
                        ? t('beneficiaries.form.language_not_specified')
                        : t('beneficiaries.form.language_' + beneficiary.language_spoken_at_home) !== 'beneficiaries.form.language_' + beneficiary.language_spoken_at_home
                          ? t('beneficiaries.form.language_' + beneficiary.language_spoken_at_home)
                          : beneficiary.language_spoken_at_home
                  }</Text>
                </View>
              )}
              {/* Notes */}
              {beneficiary.notes && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.beneficiary_notes')}:</Text>
                  <Text style={styles.profileValue}>{beneficiary.notes}</Text>
                </View>
              )}
            </View>
          )}
          {/* Informant Information section */}
          {options.includeInformant !== false && informantProfile && (
            <View style={styles.section}>
              <Text style={styles.subtitle}>{t('pdf.informant_information')}</Text>
              {informantProfile.name && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.informant_name')}:</Text>
                  <Text style={styles.profileValue}>{informantProfile.name}</Text>
                </View>
              )}
              {informantProfile.role && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.informant_role')}:</Text>
                  <Text style={styles.profileValue}>{informantProfile.role}</Text>
                </View>
              )}
              {informantProfile.agency && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.informant_agency')}:</Text>
                  <Text style={styles.profileValue}>{informantProfile.agency}</Text>
                </View>
              )}
              {informantProfile.address && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.informant_address')}:</Text>
                  <Text style={styles.profileValue}>{informantProfile.address}</Text>
                </View>
              )}
              {informantProfile.email && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.informant_email')}:</Text>
                  <Text style={styles.profileValue}>{informantProfile.email}</Text>
                </View>
              )}
              {informantProfile.phone && (
                <View style={styles.profileDetail}>
                  <Text style={styles.profileLabel}>{t('pdf.informant_phone')}:</Text>
                  <Text style={styles.profileValue}>{informantProfile.phone}</Text>
                </View>
              )}
            </View>
          )}
          {/* Assessment details section (Barem type) */}
          <View style={styles.section}>
            <Text style={styles.subtitle}>{t('pdf.assessment_details')}</Text>
            <View style={styles.profileDetail}>
              <Text style={styles.profileLabel}>{t('pdf.barem_type')}:</Text>
              <Text style={styles.profileValue}>
                {t(`assessment.results.barem.${baremTypeKeyMap[baremType] || baremType}`)}
              </Text>
            </View>
          </View>
        </View>
        <Footer />
      </Page>
    );
  }

  // Track which dimensions are actually added to pages
  const includedDimensions: string[] = [];

  // Sort dimensions according to the specified order
  const getDimensionOrder = (code: string): number => {
    const orderMap: Record<string, number> = {
      'be': 0,  // Benestar emocional
      'ri': 1,  // Relacions interpersonals
      'bm': 2,  // Benestar material
      'dp': 3,  // Desenvolupament personal
      'bf': 4,  // Benestar físic
      'au': 5,  // Autodeterminació
      'is': 6,  // Inclusió social
      'dr': 7,  // Drets
    };
    return orderMap[code] !== undefined ? orderMap[code] : 999; // Put unknown codes at the end
  };

  // Filter dimensions completely without questions or with only unanswered questions
  const dimensionsWithAnsweredQuestions = dimensions.filter(dimension => {
    const dimensionId = String(dimension.id);
    const dimensionQuestions = questionsByDimension[dimensionId] || [];
    // Only include dimensions that have at least one question with an answer
    const hasAnsweredQuestions = dimensionQuestions.some(q => answers[q.question_number] !== undefined);
    return dimensionQuestions.length > 0 && hasAnsweredQuestions;
  });

  // Sort dimensions by the custom order
  const sortedDimensions = [...dimensionsWithAnsweredQuestions].sort((a, b) => 
    getDimensionOrder(a.code) - getDimensionOrder(b.code)
  );

  // Pages for each dimension - use the sorted, filtered dimensions
  sortedDimensions.forEach((dimension) => {
    const dimensionId = String(dimension.id);
    
    // Get questions for this dimension
    const dimensionQuestions = getQuestionsForDimension(dimensionId);
    includedDimensions.push(dimension.code);
    
    pages.push(
      <Page key={`dimension-${dimensionId}`} size="A4" style={styles.page}>
        <Header />
        <View style={styles.sectionWrapper}>
          <View style={styles.section}>
            <View style={{ 
              backgroundColor: '#f0f9ff', 
              padding: 3, 
              borderRadius: 3, 
              borderLeftWidth: 2, 
              borderLeftColor: '#3b82f6',
              marginBottom: 8
            }}>
              <Text style={styles.dimensionTitle}>{t(`dimensions.${dimension.code}`)}</Text>
            </View>
            
            {dimensionQuestions.length > 0 ? (
              <View style={[styles.table, { marginTop: 5 }]}>
                {/* Table Header */}
                <View style={[styles.tableRow, { backgroundColor: '#f1f5f9' }]}>
                  <View style={[styles.tableHeader, { flex: 3 }]}>
                    <Text>{t('pdf.question')}</Text>
                  </View>
                  <View style={[styles.tableHeader, { flex: 4 }]}>
                    <Text>{t('pdf.answer_options')}</Text>
                  </View>
                </View>

                {/* Questions and Answers */}
                {dimensionQuestions
                  .sort((a, b) => a.question_number - b.question_number)
                  .map((question, questionIndex) => {
                    const answerValue = answers[question.question_number];
                    
                    // Get the question text
                    let questionText = '';
                    const translationKey = `assessment.questions.${dimension.code}.${question.question_number}`;
                    
                    // Try translation first, fallback to database text
                    if (translations[translationKey] && translations[translationKey] !== translationKey) {
                      questionText = translations[translationKey];
                    } else {
                      questionText = question.text || `Question ${question.question_number}`;
                    }
                    
                    return (
                      <View key={question.id} style={[
                        styles.tableRow, 
                        { backgroundColor: questionIndex % 2 === 0 ? '#ffffff' : '#f8fafc' }
                      ]}>
                        <View style={[styles.tableCell, { flex: 3 }]}>
                          <Text>
                            <Text style={styles.questionNumber}>{question.question_number}.</Text> {questionText}
                          </Text>
                        </View>
                        <View style={[styles.tableCell, { flex: 4, flexDirection: 'row' }]}>
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                            {[
                              { value: 1, key: 'assessment.answers.never' },
                              { value: 2, key: 'assessment.answers.sometimes' },
                              { value: 3, key: 'assessment.answers.frequently' },
                              { value: 4, key: 'assessment.answers.always' }
                            ].map(option => (
                              <View key={option.value} style={{ flexDirection: 'row', width: '50%', marginBottom: 2 }}>
                                <View style={[
                                  styles.checkBox, 
                                 // Handle inverted questions correctly
                                 (question.inverted 
                                   ? (5 - answerValue) === option.value 
                                   : answerValue === option.value) 
                                   ? styles.checkedBox : {}
                                ]}>
                                 {(question.inverted 
                                   ? (5 - answerValue) === option.value 
                                   : answerValue === option.value) && 
                                   <Text style={{ color: 'white', fontSize: 6 }}>✓</Text>}
                                </View>
                                <Text style={{ fontSize: 8, marginLeft: 2 }}>{t(option.key)}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      </View>
                    );
                  })}
              </View>
            ) : (
              <View style={{ 
                padding: 15, 
                backgroundColor: '#fef2f2', 
                borderRadius: 5, 
                borderLeftWidth: 4, 
                borderLeftColor: '#ef4444' 
              }}>
                <Text style={[styles.text, { color: '#b91c1c' }]}>
                  {t('pdf.no_questions_for_dimension') || 
                   'No questions found for this dimension. Please verify this dimension has questions assigned.'}
                </Text>
                <Text style={[styles.text, { color: '#b91c1c', marginTop: 5 }]}>
                  Dimension ID: {dimension.id}, Code: {dimension.code}
                </Text>
              </View>
            )}
            
            {/* Add dimension summary if available */}
            {dimensionScores[dimension.id] && (
              <View style={{ marginTop: 10, borderTop: '0.5pt solid #e2e8f0', paddingTop: 5 }}>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e40af', marginBottom: 5 }}>
                  {t('pdf.dimension_summary') !== 'pdf.dimension_summary' 
                    ? t('pdf.dimension_summary') 
                    : options.language === 'es' 
                      ? 'Resumen de la dimensión'
                      : options.language === 'en'
                        ? 'Dimension Summary'
                        : 'Resum de la dimensió'}
                </Text>
                
                <View style={{ flexDirection: 'row', marginTop: 5 }}>
                  <View style={{ flex: 1, padding: 5, backgroundColor: '#f1f5f9', borderRadius: 3, marginRight: 3 }}>
                    <Text style={{ fontSize: 8, color: '#64748b', textAlign: 'center' }}>{t('assessment.results.direct')}</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#0f172a', textAlign: 'center' }}>{dimensionScores[dimension.id]?.direct_score || '-'}</Text>
                  </View>
                  
                  <View style={{ flex: 1, padding: 5, backgroundColor: '#f1f5f9', borderRadius: 3, marginRight: 3 }}>
                    <Text style={{ fontSize: 8, color: '#64748b', textAlign: 'center' }}>{t('assessment.results.standard')}</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#0f172a', textAlign: 'center' }}>{dimensionScores[dimension.id]?.standard_score || '-'}</Text>
                  </View>
                  
                  <View style={{ flex: 1, padding: 5, backgroundColor: '#f1f5f9', borderRadius: 3 }}>
                    <Text style={{ fontSize: 8, color: '#64748b', textAlign: 'center' }}>{t('assessment.results.percentile')}</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#0f172a', textAlign: 'center' }}>{dimensionScores[dimension.id]?.percentile === 0 ? '<1' : dimensionScores[dimension.id]?.percentile || '-'}</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>
        
        <Footer />
      </Page>
    );
  });

  // Results Table Page
  if (options.includeResults && sortedDimensions.length > 0) {
    pages.push(
      <Page key="results" size="A4" style={styles.page}>
        <Header />
        <View style={styles.sectionWrapper}>
          <View style={styles.section}>
            <Text style={styles.subtitle}>{t('assessment.results.title')}</Text>
            
            <View style={styles.table}>
              {/* Table Header */}
              <View style={[styles.tableRow, { backgroundColor: '#f1f5f9' }]}>
                <View style={[styles.tableHeader, { flex: 2 }]}>
                  <Text>{t('assessment.results.dimension')}</Text>
                </View>
                <View style={[styles.tableHeader, { flex: 1, textAlign: 'center' }]}>
                  <Text>{t('assessment.results.direct')}</Text>
                </View>
                <View style={[styles.tableHeader, { flex: 1, textAlign: 'center' }]}>
                  <Text>{t('assessment.results.standard')}</Text>
                </View>
                <View style={[styles.tableHeader, { flex: 1, textAlign: 'center' }]}>
                  <Text>{t('assessment.results.percentile')}</Text>
                </View>
              </View>

              {/* Dimension Scores */}
              {sortedDimensions.map((dimension, index) => (
                <View 
                  key={dimension.id} 
                  style={[
                    styles.tableRow, 
                    { backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc' }
                  ]}
                >
                  <View style={[styles.tableCell, { flex: 2 }]}>
                    <Text>{t(`dimensions.${dimension.code}`)}</Text>
                  </View>
                  <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                    <Text>{dimensionScores[dimension.id]?.direct_score || '-'}</Text>
                  </View>
                  <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                    <Text>{dimensionScores[dimension.id]?.standard_score || '-'}</Text>
                  </View>
                  <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                    <Text>{dimensionScores[dimension.id]?.percentile === 0 ? '<1' : dimensionScores[dimension.id]?.percentile || '-'}</Text>
                  </View>
                </View>
              ))}

              {/* Divider Row */}
              <View style={[styles.tableRow, { borderBottomWidth: 2, borderBottomColor: '#cbd5e1' }]}>
                <View style={[styles.tableCell, { flex: 6, borderRightWidth: 0 }]}>
                  <Text style={{ fontSize: 1 }}> </Text>
                </View>
              </View>

              {/* Total Score */}
              <View style={[styles.tableRow, { backgroundColor: '#f1f5f9' }]}>
                <View style={[styles.tableCell, { flex: 3 }]}>
                  <Text style={{ fontWeight: 'bold', color: '#334155' }}>{t('assessment.results.total_score')}</Text>
                </View>
                <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                  <Text>-</Text>
                </View>
                <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                  <Text style={{ fontWeight: 'bold' }}>{dimensionScores['total']?.standard_score || '-'}</Text>
                </View>
                <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                  <Text>{dimensionScores['total']?.percentile === 0 ? '<1' : '-'}</Text>
                </View>
              </View>

              {/* QoL Index */}
              <View style={[styles.tableRow, { backgroundColor: '#dbeafe' }]}>
                <View style={[styles.tableCell, { flex: 3 }]}>
                  <Text style={{ fontWeight: 'bold', color: '#1e40af' }}>{t('assessment.results.qol_index')}</Text>
                </View>
                <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                  <Text>-</Text>
                </View>
                <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                  <Text style={{ fontWeight: 'bold', color: '#1e40af' }}>{dimensionScores['total']?.qol_index || '-'}</Text>
                </View>
                <View style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                  <Text style={{ fontWeight: 'bold' }}>{dimensionScores['total']?.percentile === 0 ? '<1' : dimensionScores['total']?.percentile || '-'}</Text>
                </View>
              </View>
            </View>
            
            <View style={{ marginTop: 15 }}>
              <Text style={styles.text}>
                {t('assessment.results.interpretation') !== 'assessment.results.interpretation'
                  ? t('assessment.results.interpretation')
                  : options.language === 'es'
                    ? 'La puntuación estándar media es 100 con una desviación estándar de 15. Puntuaciones de 100 a 115 indican un buen nivel de calidad de vida. Puntuaciones inferiores a 85 pueden indicar riesgos para el bienestar del individuo.'
                    : options.language === 'en'
                      ? 'The average standard score is 100 with a standard deviation of 15. Scores from 100 to 115 indicate a good level of quality of life. Scores below 85 may indicate risks to the individual\'s well-being.'
                      : 'La puntuació estàndard mitjana és 100 amb una desviació estàndard de 15. Puntuacions de 100 a 115 indiquen un bon nivell de qualitat de vida. Puntuacions inferiors a 85 poden indicar riscos per al benestar de l\'individu.'}
              </Text>
            </View>
          </View>
        </View>
        
        <Footer />
      </Page>
    );
  }

  // Spider Graph Page
  if (options.includeSpiderGraph && spiderGraphImageUrl) {
    pages.push(
      <Page key="graph" size="A4" style={styles.page}>
        <Header />
        <View style={styles.sectionWrapper}>
          <View style={styles.section}>
            <Text style={styles.subtitle}>{t('assessment.results.qol_profile')}</Text>
            
            <View style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 550 }}>
              <Image src={spiderGraphImageUrl} style={styles.graphImage} />
            </View>
          </View>
        </View>
        
        <Footer />
      </Page>
    );
  }

  return (
    <Document>
      {pages}
    </Document>
  );
}