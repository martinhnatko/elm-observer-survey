module Counter exposing (Model, Msg(..), init, main, update, view)

import Browser
import Html exposing (Html, button, div, h1, input, label, p, span, text)
import Html.Attributes exposing (class, type_, value)
import Html.Events exposing (onClick, onInput)


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }



-- MODEL: what the app remembers


type alias Model =
    { count : Int
    , step : Int
    , label : String
    }


init : Model
init =
    { count = 0
    , step = 1
    , label = "Clicks"
    }



-- UPDATE: what happens after a click or typing


type Msg
    = Increment
    | Decrement
    | Reset
    | SetStep String
    | SetLabel String


update : Msg -> Model -> Model
update msg model =
    case msg of
        Increment ->
            { model | count = model.count + model.step }

        Decrement ->
            { model | count = model.count - model.step }

        Reset ->
            { model | count = 0 }

        SetStep text ->
            case String.toInt text of
                Just step ->
                    { model | step = step }

                Nothing ->
                    model

        SetLabel newLabel ->
            { model
                | label = newLabel
                , count = 0 -- @bug
            }



-- VIEW: what is on the screen


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "Counter" ]
        , div [ class "card" ]
            [ p [ class "big" ] [ text (model.label ++ ": " ++ String.fromInt model.count) ]
            , div [ class "row" ]
                [ button [ class "btn", onClick Decrement ] [ text "−" ]
                , button [ class "btn", onClick Increment ] [ text "+" ]
                , button [ class "btn secondary", onClick Reset ] [ text "Reset" ]
                ]
            ]
        , div [ class "card" ]
            [ label [ class "field" ]
                [ span [] [ text "Step" ]
                , input [ type_ "number", value (String.fromInt model.step), onInput SetStep ] []
                ]
            , label [ class "field" ]
                [ span [] [ text "Label" ]
                , input [ value model.label, onInput SetLabel ] []
                ]
            ]
        ]
