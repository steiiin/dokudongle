import { textIf } from "@/utils/filter"
import { capitalizeBegin, concatDoku, prefix, suffix } from "@/utils/text"

export class Setting {

  public mobility: string
  public location: string
  public helpers: string[]
  public forcedEntryBy: string
  public isBgCase: boolean
  public isAlone: boolean

  // #####################################################################

  constructor()
  {
    this.mobility = ''
    this.location = ''
    this.helpers = []
    this.forcedEntryBy = ''
    this.isBgCase = false
    this.isAlone = false
  }

  // #####################################################################

  get isEmpty(): boolean {
    return this.mobility == ''
      && this.location == ''
      && this.helpers.length == 0
      && this.forcedEntryBy.trim() == ''
      && !this.isBgCase
      && !this.isAlone
  }

  // #####################################################################

  public generateText(): string
  {
    const helpers = this.helpers.map(e => e === 'nursing'
      ? (this.location === 'Pflegeheim' ? 'Pflegepersonal' : 'Pflegedienst')
      : e).join('+')

    return capitalizeBegin(
      concatDoku([
        this.location,
        textIf('alleinlebend', this.isAlone),
        this.mobility,
        prefix('Türöffnung durch', this.forcedEntryBy),
        textIf('BG-Fall', this.isBgCase),
        suffix(helpers, 'vor Ort'),
      ])
    )
  }

}
