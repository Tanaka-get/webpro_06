# レポート用のシステム遷移図

### 今回はkeiyo2で例える
#### ページ遷移図
```mermaid
stateDiagram-v2
    direction LR

    state "駅一覧 (/keiyo2)" as List
    state "駅詳細画面" as Detail {
        state "東京駅 (/keiyo2/0)" as St0
        state "八丁堀駅 (/keiyo2/1)" as St1
        state "新木場駅 (/keiyo2/2)" as St2
    }

    [*] --> List
    List --> St0 : 駅名を選択
    List --> St1 : 駅名を選択
    List --> St2 : 駅名を選択
    Detail --> List : 一覧に戻る

    
