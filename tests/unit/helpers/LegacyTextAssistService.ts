import { TextAssistService as LightweightTextAssistService } from '@/services/text-assist/TextAssistService'
import { AutocorrectService } from '@/services/text-assist/AutocorrectService'
import { TextAssistStateRepository, type TextAssistStateRepositoryLike } from '@/services/text-assist/persistence'
/** Historical regression baseline, retained until physical-device acceptance. */
export class TextAssistService extends LightweightTextAssistService {
  declare readonly autocorrect: AutocorrectService
  constructor(repository: TextAssistStateRepositoryLike = new TextAssistStateRepository()) {
    super(repository, new AutocorrectService(repository))
  }
}
