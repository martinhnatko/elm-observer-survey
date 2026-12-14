/**
 * The Elm code of the "Logged" wrapper around a scenario app. It runs the
 * app unchanged and prints, with Debug.log:
 *
 *   init: <first model>
 *   msg: <every message>
 *   model: <the model after it>
 *
 * The scenarios are Browser.sandbox apps; the wrapper turns them into a
 * Browser.element app (with Cmd.none), which ElmObserver can run.
 */
export function loggedWrapper(moduleName) {
  const m = moduleName;
  return `module Logged${m} exposing (main)

import Browser
import ${m}


main : Program () ${m}.Model ${m}.Msg
main =
    Browser.element
        { init = loggedInit
        , update = loggedUpdate
        , view = ${m}.view
        , subscriptions = \\_ -> Sub.none
        }


loggedInit : () -> ( ${m}.Model, Cmd ${m}.Msg )
loggedInit _ =
    let
        _ =
            Debug.log "init" ${m}.init
    in
    ( ${m}.init, Cmd.none )


loggedUpdate : ${m}.Msg -> ${m}.Model -> ( ${m}.Model, Cmd ${m}.Msg )
loggedUpdate msg model =
    let
        _ =
            Debug.log "msg" msg

        newModel =
            ${m}.update msg model

        _ =
            Debug.log "model" newModel
    in
    ( newModel, Cmd.none )
`;
}
